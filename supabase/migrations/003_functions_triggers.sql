-- ============================================================
-- Medicine Shop POS — Functions & Triggers
-- 003_functions_triggers.sql
-- FEFO batch selection, invoice generation, audit logging
-- ============================================================

-- ==================== INVOICE NUMBER GENERATION ====================

-- Per-branch sequential invoice number
-- Format: INV-YYYYMMDD-NNNN (e.g., INV-20260725-0001)
-- Uses advisory lock to prevent race conditions
CREATE OR REPLACE FUNCTION generate_invoice_number(p_branch_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_date TEXT;
  v_count INTEGER;
  v_invoice TEXT;
BEGIN
  v_date := to_char(CURRENT_DATE, 'YYYYMMDD');

  -- Lock on a hash of branch_id to prevent concurrent invoice generation for same branch
  PERFORM pg_advisory_xact_lock(hashtext(p_branch_id::text || v_date));

  -- Count today's invoices for this branch
  SELECT COUNT(*) + 1 INTO v_count
  FROM sales
  WHERE branch_id = p_branch_id
    AND created_at::date = CURRENT_DATE;

  v_invoice := 'INV-' || v_date || '-' || lpad(v_count::text, 4, '0');

  RETURN v_invoice;
END;
$$;

-- ==================== FEFO BATCH SELECTION + SALE PROCESSING ====================

-- Main sale processing function
-- Handles: FEFO batch selection, stock deduction, invoice generation, totals
-- Input: JSON with sale details and line items
-- Returns: the created sale ID
CREATE OR REPLACE FUNCTION process_sale(sale_data JSONB)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sale_id UUID;
  v_invoice_number TEXT;
  v_branch_id UUID;
  v_cashier_id UUID;
  v_item JSONB;
  v_batch RECORD;
  v_remaining INTEGER;
  v_deduct INTEGER;
  v_line_total NUMERIC(12,2);
  v_subtotal NUMERIC(12,2) := 0;
  v_tax_total NUMERIC(12,2) := 0;
  v_discount_total NUMERIC(12,2) := 0;
  v_gst_rate NUMERIC(5,2);
  v_unit_price NUMERIC(12,2);
  v_line_discount NUMERIC(12,2);
  v_taxable_amount NUMERIC(12,2);
  v_tax_amount NUMERIC(12,2);
BEGIN
  -- Extract sale-level data
  v_branch_id := (sale_data->>'branch_id')::UUID;
  v_cashier_id := (sale_data->>'cashier_id')::UUID;

  -- Verify cashier belongs to this branch and is active
  IF NOT EXISTS (
    SELECT 1 FROM staff
    WHERE id = v_cashier_id AND branch_id = v_branch_id AND is_active = true
  ) THEN
    RAISE EXCEPTION 'Unauthorized: cashier does not belong to this branch or is inactive';
  END IF;

  -- Generate invoice number
  v_invoice_number := generate_invoice_number(v_branch_id);

  -- Create the sale record first (without totals — we'll update after processing items)
  INSERT INTO sales (
    id, branch_id, cashier_id, customer_id, invoice_number,
    payment_method, payment_status, prescription_image_url, notes,
    subtotal, discount_amount, tax_amount, total_amount
  ) VALUES (
    gen_random_uuid(),
    v_branch_id,
    v_cashier_id,
    (sale_data->>'customer_id')::UUID,
    v_invoice_number,
    (sale_data->>'payment_method')::payment_method,
    COALESCE((sale_data->>'payment_status')::payment_status, 'paid'),
    sale_data->>'prescription_image_url',
    sale_data->>'notes',
    0, 0, 0, 0
  ) RETURNING id INTO v_sale_id;

  -- Process each line item
  FOR v_item IN SELECT * FROM jsonb_array_elements(sale_data->'items')
  LOOP
    v_remaining := (v_item->>'quantity')::INTEGER;
    v_line_discount := COALESCE((v_item->>'line_discount')::NUMERIC, 0);

    IF v_remaining <= 0 THEN
      RAISE EXCEPTION 'Invalid quantity for medicine %', v_item->>'medicine_id';
    END IF;

    -- Get the GST rate for this medicine
    SELECT gst_rate INTO v_gst_rate
    FROM medicines
    WHERE id = (v_item->>'medicine_id')::UUID;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Medicine % not found', v_item->>'medicine_id';
    END IF;

    -- FEFO: Select batches ordered by earliest expiry date
    FOR v_batch IN
      SELECT b.id, b.selling_price, b.quantity_available, b.expiry_date
      FROM batches b
      WHERE b.medicine_id = (v_item->>'medicine_id')::UUID
        AND b.branch_id = v_branch_id
        AND b.quantity_available > 0
        AND b.expiry_date > CURRENT_DATE  -- Block expired batches
      ORDER BY b.expiry_date ASC
      FOR UPDATE  -- Lock rows to prevent concurrent modification
    LOOP
      EXIT WHEN v_remaining <= 0;

      -- Determine how much to deduct from this batch
      v_deduct := LEAST(v_remaining, v_batch.quantity_available);

      -- Use the batch selling price (or override from cart if provided)
      v_unit_price := COALESCE(
        (v_item->>'unit_price')::NUMERIC,
        v_batch.selling_price
      );

      -- Calculate line total: (unit_price * quantity) - discount
      -- Then add GST on the discounted amount
      v_taxable_amount := (v_unit_price * v_deduct) - (v_line_discount * v_deduct / (v_item->>'quantity')::INTEGER);
      v_tax_amount := ROUND(v_taxable_amount * v_gst_rate / 100, 2);
      v_line_total := v_taxable_amount + v_tax_amount;

      -- Insert sale item
      INSERT INTO sale_items (
        sale_id, medicine_id, batch_id,
        quantity, unit_price, gst_rate, line_discount, line_total
      ) VALUES (
        v_sale_id,
        (v_item->>'medicine_id')::UUID,
        v_batch.id,
        v_deduct,
        v_unit_price,
        v_gst_rate,
        ROUND(v_line_discount * v_deduct / (v_item->>'quantity')::INTEGER, 2),
        v_line_total
      );

      -- Deduct stock from batch
      UPDATE batches
      SET quantity_available = quantity_available - v_deduct
      WHERE id = v_batch.id;

      -- Accumulate totals
      v_subtotal := v_subtotal + (v_unit_price * v_deduct);
      v_tax_total := v_tax_total + v_tax_amount;
      v_discount_total := v_discount_total + ROUND(v_line_discount * v_deduct / (v_item->>'quantity')::INTEGER, 2);

      v_remaining := v_remaining - v_deduct;
    END LOOP;

    -- If we couldn't fulfill the full quantity, raise an error
    IF v_remaining > 0 THEN
      RAISE EXCEPTION 'Insufficient stock for medicine %. Short by % units.',
        (SELECT name FROM medicines WHERE id = (v_item->>'medicine_id')::UUID),
        v_remaining;
    END IF;
  END LOOP;

  -- Update the sale record with final totals
  UPDATE sales
  SET subtotal = v_subtotal,
      discount_amount = v_discount_total,
      tax_amount = v_tax_total,
      total_amount = v_subtotal - v_discount_total + v_tax_total
  WHERE id = v_sale_id;

  -- Log to audit
  INSERT INTO audit_log (actor_id, action, entity_type, entity_id, new_values)
  VALUES (
    v_cashier_id,
    'sale_created',
    'sale',
    v_sale_id,
    jsonb_build_object(
      'invoice_number', v_invoice_number,
      'total_amount', v_subtotal - v_discount_total + v_tax_total,
      'payment_method', sale_data->>'payment_method'
    )
  );

  RETURN v_sale_id;
END;
$$;

-- ==================== RETURN PROCESSING ====================

-- Process a return: reverse stock, create return record, log audit
CREATE OR REPLACE FUNCTION process_return(return_data JSONB)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_return_id UUID;
  v_sale_item RECORD;
  v_quantity INTEGER;
  v_refund NUMERIC(12,2);
  v_processor_id UUID;
BEGIN
  v_quantity := (return_data->>'quantity')::INTEGER;
  v_processor_id := (return_data->>'processed_by')::UUID;

  -- Verify the processor is pharmacist+
  IF NOT EXISTS (
    SELECT 1 FROM staff
    WHERE id = v_processor_id
      AND role IN ('owner', 'manager', 'pharmacist')
      AND is_active = true
  ) THEN
    RAISE EXCEPTION 'Unauthorized: only pharmacist or above can process returns';
  END IF;

  -- Get the original sale item
  SELECT si.*, s.branch_id
  INTO v_sale_item
  FROM sale_items si
  JOIN sales s ON s.id = si.sale_id
  WHERE si.id = (return_data->>'sale_item_id')::UUID;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Sale item not found';
  END IF;

  -- Verify return quantity doesn't exceed sold quantity
  -- (accounting for any previous returns on this sale item)
  IF v_quantity > v_sale_item.quantity - COALESCE(
    (SELECT SUM(r.quantity) FROM returns r WHERE r.sale_item_id = v_sale_item.id), 0
  ) THEN
    RAISE EXCEPTION 'Return quantity exceeds available quantity for return';
  END IF;

  -- Calculate refund amount proportionally
  v_refund := ROUND(v_sale_item.line_total * v_quantity / v_sale_item.quantity, 2);

  -- Create return record
  INSERT INTO returns (
    sale_id, sale_item_id, batch_id, quantity,
    reason_code, refund_amount, notes, processed_by
  ) VALUES (
    v_sale_item.sale_id,
    v_sale_item.id,
    v_sale_item.batch_id,
    v_quantity,
    (return_data->>'reason_code')::return_reason,
    v_refund,
    return_data->>'notes',
    v_processor_id
  ) RETURNING id INTO v_return_id;

  -- Reverse stock: add quantity back to the original batch
  UPDATE batches
  SET quantity_available = quantity_available + v_quantity
  WHERE id = v_sale_item.batch_id;

  -- Log to audit
  INSERT INTO audit_log (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    v_processor_id,
    'return_processed',
    'return',
    v_return_id,
    jsonb_build_object(
      'sale_item_id', v_sale_item.id,
      'quantity', v_quantity,
      'refund_amount', v_refund,
      'reason', return_data->>'reason_code'
    )
  );

  RETURN v_return_id;
END;
$$;

-- ==================== STOCK ADJUSTMENT WITH AUDIT ====================

CREATE OR REPLACE FUNCTION adjust_stock(
  p_batch_id UUID,
  p_adjustment_type adjustment_type,
  p_quantity_delta INTEGER,
  p_reason TEXT,
  p_adjusted_by UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_adjustment_id UUID;
  v_old_qty INTEGER;
  v_new_qty INTEGER;
BEGIN
  -- Verify adjuster is manager+
  IF NOT EXISTS (
    SELECT 1 FROM staff
    WHERE id = p_adjusted_by
      AND role IN ('owner', 'manager')
      AND is_active = true
  ) THEN
    RAISE EXCEPTION 'Unauthorized: only manager or above can adjust stock';
  END IF;

  -- Get current quantity
  SELECT quantity_available INTO v_old_qty
  FROM batches WHERE id = p_batch_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Batch not found';
  END IF;

  v_new_qty := v_old_qty + p_quantity_delta;

  IF v_new_qty < 0 THEN
    RAISE EXCEPTION 'Adjustment would result in negative stock (current: %, delta: %)', v_old_qty, p_quantity_delta;
  END IF;

  -- Update batch
  UPDATE batches SET quantity_available = v_new_qty WHERE id = p_batch_id;

  -- Create adjustment record
  INSERT INTO stock_adjustments (batch_id, adjustment_type, quantity_delta, reason, adjusted_by)
  VALUES (p_batch_id, p_adjustment_type, p_quantity_delta, p_reason, p_adjusted_by)
  RETURNING id INTO v_adjustment_id;

  -- Audit log
  INSERT INTO audit_log (actor_id, action, entity_type, entity_id, old_values, new_values, metadata)
  VALUES (
    p_adjusted_by,
    'stock_adjusted',
    'batch',
    p_batch_id,
    jsonb_build_object('quantity_available', v_old_qty),
    jsonb_build_object('quantity_available', v_new_qty),
    jsonb_build_object(
      'adjustment_type', p_adjustment_type::text,
      'quantity_delta', p_quantity_delta,
      'reason', p_reason
    )
  );

  RETURN v_adjustment_id;
END;
$$;

-- ==================== PRICE CHANGE AUDIT TRIGGER ====================

CREATE OR REPLACE FUNCTION audit_price_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.selling_price IS DISTINCT FROM NEW.selling_price
     OR OLD.mrp IS DISTINCT FROM NEW.mrp THEN
    INSERT INTO audit_log (actor_id, action, entity_type, entity_id, old_values, new_values)
    VALUES (
      (SELECT auth.uid()),
      'price_changed',
      'batch',
      NEW.id,
      jsonb_build_object('selling_price', OLD.selling_price, 'mrp', OLD.mrp),
      jsonb_build_object('selling_price', NEW.selling_price, 'mrp', NEW.mrp)
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_audit_price_change
  AFTER UPDATE ON batches
  FOR EACH ROW
  EXECUTE FUNCTION audit_price_change();

-- ==================== ROLE CHANGE AUDIT TRIGGER ====================

CREATE OR REPLACE FUNCTION audit_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    INSERT INTO audit_log (actor_id, action, entity_type, entity_id, old_values, new_values)
    VALUES (
      (SELECT auth.uid()),
      'role_changed',
      'staff',
      NEW.id,
      jsonb_build_object('role', OLD.role::text),
      jsonb_build_object('role', NEW.role::text)
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_audit_role_change
  AFTER UPDATE ON staff
  FOR EACH ROW
  EXECUTE FUNCTION audit_role_change();

-- ==================== PREVENT EXPIRED BATCH SALE (SAFETY NET) ====================
-- The process_sale function already blocks expired batches via WHERE clause,
-- but this trigger provides defense-in-depth if someone bypasses the function.

CREATE OR REPLACE FUNCTION prevent_expired_sale()
RETURNS TRIGGER
LANGUAGE plpgsql AS $$
DECLARE
  v_expiry DATE;
BEGIN
  SELECT expiry_date INTO v_expiry FROM batches WHERE id = NEW.batch_id;

  IF v_expiry <= CURRENT_DATE THEN
    RAISE EXCEPTION 'Cannot sell from expired batch (batch_id: %, expiry: %)', NEW.batch_id, v_expiry;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prevent_expired_sale
  BEFORE INSERT ON sale_items
  FOR EACH ROW
  EXECUTE FUNCTION prevent_expired_sale();
