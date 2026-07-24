-- ============================================================
-- Medicine Shop POS — Row Level Security Policies
-- 002_rls_policies.sql
-- RLS on every table, scoped by branch_id and staff.role
-- ============================================================

-- ==================== HELPER FUNCTIONS ====================

-- Get the calling user's branch_id (cached per query via SELECT wrapper)
CREATE OR REPLACE FUNCTION get_staff_branch_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT branch_id FROM staff WHERE id = auth.uid() AND is_active = true;
$$;

-- Get the calling user's role
CREATE OR REPLACE FUNCTION get_staff_role()
RETURNS staff_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM staff WHERE id = auth.uid() AND is_active = true;
$$;

-- Check if the calling user is an owner
CREATE OR REPLACE FUNCTION is_owner()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM staff WHERE id = auth.uid() AND role = 'owner' AND is_active = true
  );
$$;

-- Check if the calling user is a manager or above
CREATE OR REPLACE FUNCTION is_manager_or_above()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM staff
    WHERE id = auth.uid()
      AND role IN ('owner', 'manager')
      AND is_active = true
  );
$$;

-- Check if the calling user is a pharmacist or above
CREATE OR REPLACE FUNCTION is_pharmacist_or_above()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM staff
    WHERE id = auth.uid()
      AND role IN ('owner', 'manager', 'pharmacist')
      AND is_active = true
  );
$$;

-- ==================== ENABLE RLS ON ALL TABLES ====================

ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- ==================== BRANCHES ====================

-- Owners can see all branches; others see only their own
CREATE POLICY branches_select ON branches FOR SELECT
  USING (
    (SELECT is_owner()) OR id = (SELECT get_staff_branch_id())
  );

-- Only owners can insert/update branches
CREATE POLICY branches_insert ON branches FOR INSERT
  WITH CHECK ((SELECT is_owner()));

CREATE POLICY branches_update ON branches FOR UPDATE
  USING ((SELECT is_owner()))
  WITH CHECK ((SELECT is_owner()));

-- ==================== STAFF ====================

-- Owners see all staff; managers see own branch; others see themselves
CREATE POLICY staff_select ON staff FOR SELECT
  USING (
    (SELECT is_owner())
    OR (branch_id = (SELECT get_staff_branch_id()) AND (SELECT is_manager_or_above()))
    OR id = (SELECT auth.uid())
  );

-- Only owners can create staff
CREATE POLICY staff_insert ON staff FOR INSERT
  WITH CHECK ((SELECT is_owner()));

-- Owners can update any staff; managers can update own branch (except role changes handled by trigger)
CREATE POLICY staff_update ON staff FOR UPDATE
  USING (
    (SELECT is_owner())
    OR (branch_id = (SELECT get_staff_branch_id()) AND (SELECT is_manager_or_above()))
  )
  WITH CHECK (
    (SELECT is_owner())
    OR (branch_id = (SELECT get_staff_branch_id()) AND (SELECT is_manager_or_above()))
  );

-- ==================== SUPPLIERS ====================

-- All authenticated staff can view suppliers
CREATE POLICY suppliers_select ON suppliers FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Manager+ can manage suppliers
CREATE POLICY suppliers_insert ON suppliers FOR INSERT
  WITH CHECK ((SELECT is_manager_or_above()));

CREATE POLICY suppliers_update ON suppliers FOR UPDATE
  USING ((SELECT is_manager_or_above()))
  WITH CHECK ((SELECT is_manager_or_above()));

-- ==================== MEDICINES ====================

-- All authenticated staff can view the medicine catalog
CREATE POLICY medicines_select ON medicines FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Manager+ can manage the catalog
CREATE POLICY medicines_insert ON medicines FOR INSERT
  WITH CHECK ((SELECT is_manager_or_above()));

CREATE POLICY medicines_update ON medicines FOR UPDATE
  USING ((SELECT is_manager_or_above()))
  WITH CHECK ((SELECT is_manager_or_above()));

-- No delete — deactivate via is_active flag instead

-- ==================== BATCHES ====================

-- Staff can view batches in their branch; owners see all
CREATE POLICY batches_select ON batches FOR SELECT
  USING (
    (SELECT is_owner())
    OR branch_id = (SELECT get_staff_branch_id())
  );

-- Manager+ can insert batches (usually via GRN)
CREATE POLICY batches_insert ON batches FOR INSERT
  WITH CHECK (
    (SELECT is_manager_or_above())
    AND branch_id = (SELECT get_staff_branch_id())
  );

-- Manager+ can update batches in their branch
CREATE POLICY batches_update ON batches FOR UPDATE
  USING (
    (SELECT is_manager_or_above())
    AND branch_id = (SELECT get_staff_branch_id())
  )
  WITH CHECK (
    (SELECT is_manager_or_above())
    AND branch_id = (SELECT get_staff_branch_id())
  );

-- ==================== CUSTOMERS ====================

-- Staff can view customers in their branch; owners see all
CREATE POLICY customers_select ON customers FOR SELECT
  USING (
    (SELECT is_owner())
    OR branch_id = (SELECT get_staff_branch_id())
  );

-- Pharmacist+ can manage customers in their branch
CREATE POLICY customers_insert ON customers FOR INSERT
  WITH CHECK (
    (SELECT is_pharmacist_or_above())
    AND branch_id = (SELECT get_staff_branch_id())
  );

CREATE POLICY customers_update ON customers FOR UPDATE
  USING (
    (SELECT is_pharmacist_or_above())
    AND branch_id = (SELECT get_staff_branch_id())
  )
  WITH CHECK (
    (SELECT is_pharmacist_or_above())
    AND branch_id = (SELECT get_staff_branch_id())
  );

-- ==================== PURCHASE ORDERS ====================

-- Staff can view POs in their branch; owners see all
CREATE POLICY po_select ON purchase_orders FOR SELECT
  USING (
    (SELECT is_owner())
    OR branch_id = (SELECT get_staff_branch_id())
  );

-- Manager+ can manage POs in their branch
CREATE POLICY po_insert ON purchase_orders FOR INSERT
  WITH CHECK (
    (SELECT is_manager_or_above())
    AND branch_id = (SELECT get_staff_branch_id())
  );

CREATE POLICY po_update ON purchase_orders FOR UPDATE
  USING (
    (SELECT is_manager_or_above())
    AND branch_id = (SELECT get_staff_branch_id())
  )
  WITH CHECK (
    (SELECT is_manager_or_above())
    AND branch_id = (SELECT get_staff_branch_id())
  );

-- ==================== PURCHASE ORDER ITEMS ====================

-- Visible if parent PO is visible (join-based)
CREATE POLICY poi_select ON purchase_order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM purchase_orders po
      WHERE po.id = purchase_order_items.po_id
        AND ((SELECT is_owner()) OR po.branch_id = (SELECT get_staff_branch_id()))
    )
  );

CREATE POLICY poi_insert ON purchase_order_items FOR INSERT
  WITH CHECK (
    (SELECT is_manager_or_above())
    AND EXISTS (
      SELECT 1 FROM purchase_orders po
      WHERE po.id = purchase_order_items.po_id
        AND po.branch_id = (SELECT get_staff_branch_id())
    )
  );

CREATE POLICY poi_update ON purchase_order_items FOR UPDATE
  USING (
    (SELECT is_manager_or_above())
    AND EXISTS (
      SELECT 1 FROM purchase_orders po
      WHERE po.id = purchase_order_items.po_id
        AND po.branch_id = (SELECT get_staff_branch_id())
    )
  )
  WITH CHECK (
    (SELECT is_manager_or_above())
    AND EXISTS (
      SELECT 1 FROM purchase_orders po
      WHERE po.id = purchase_order_items.po_id
        AND po.branch_id = (SELECT get_staff_branch_id())
    )
  );

-- ==================== SALES ====================

-- Staff can view sales in their branch; owners see all
CREATE POLICY sales_select ON sales FOR SELECT
  USING (
    (SELECT is_owner())
    OR branch_id = (SELECT get_staff_branch_id())
  );

-- All staff (cashier+) can create sales in their branch
-- Note: actual sale processing goes through process_sale() SECURITY DEFINER function
CREATE POLICY sales_insert ON sales FOR INSERT
  WITH CHECK (
    branch_id = (SELECT get_staff_branch_id())
  );

-- Only manager+ can update sales (e.g., status changes, notes)
CREATE POLICY sales_update ON sales FOR UPDATE
  USING (
    (SELECT is_manager_or_above())
    AND branch_id = (SELECT get_staff_branch_id())
  )
  WITH CHECK (
    (SELECT is_manager_or_above())
    AND branch_id = (SELECT get_staff_branch_id())
  );

-- ==================== SALE ITEMS ====================

-- Visible if parent sale is visible
CREATE POLICY sale_items_select ON sale_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM sales s
      WHERE s.id = sale_items.sale_id
        AND ((SELECT is_owner()) OR s.branch_id = (SELECT get_staff_branch_id()))
    )
  );

-- Insert via process_sale() function (SECURITY DEFINER bypasses RLS)
CREATE POLICY sale_items_insert ON sale_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM sales s
      WHERE s.id = sale_items.sale_id
        AND s.branch_id = (SELECT get_staff_branch_id())
    )
  );

-- ==================== RETURNS ====================

-- Staff can view returns linked to their branch's sales
CREATE POLICY returns_select ON returns FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM sales s
      WHERE s.id = returns.sale_id
        AND ((SELECT is_owner()) OR s.branch_id = (SELECT get_staff_branch_id()))
    )
  );

-- Pharmacist+ can process returns
CREATE POLICY returns_insert ON returns FOR INSERT
  WITH CHECK (
    (SELECT is_pharmacist_or_above())
    AND EXISTS (
      SELECT 1 FROM sales s
      WHERE s.id = returns.sale_id
        AND s.branch_id = (SELECT get_staff_branch_id())
    )
  );

-- ==================== STOCK ADJUSTMENTS ====================

-- Staff can view adjustments in their branch
CREATE POLICY adj_select ON stock_adjustments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM batches b
      WHERE b.id = stock_adjustments.batch_id
        AND ((SELECT is_owner()) OR b.branch_id = (SELECT get_staff_branch_id()))
    )
  );

-- Manager+ can create adjustments
CREATE POLICY adj_insert ON stock_adjustments FOR INSERT
  WITH CHECK (
    (SELECT is_manager_or_above())
    AND EXISTS (
      SELECT 1 FROM batches b
      WHERE b.id = stock_adjustments.batch_id
        AND b.branch_id = (SELECT get_staff_branch_id())
    )
  );

-- ==================== AUDIT LOG ====================

-- Manager+ can read audit log; owners see all
CREATE POLICY audit_select ON audit_log FOR SELECT
  USING ((SELECT is_manager_or_above()));

-- INSERT only — anyone can insert (triggered by functions)
CREATE POLICY audit_insert ON audit_log FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- NO UPDATE OR DELETE POLICIES — audit log is immutable
