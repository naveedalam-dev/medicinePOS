-- ============================================================
-- Medicine Shop POS — Materialized Views & Additional Indexes
-- 004_views_indexes.sql
-- Optimized read paths for expiry alerts and low-stock dashboards
-- ============================================================

-- ==================== EXPIRY ALERTS VIEW ====================

-- Materialized view for medicines expiring within a threshold
-- Refresh periodically (e.g., every hour or on-demand)
CREATE MATERIALIZED VIEW mv_expiry_alerts AS
SELECT
  b.id AS batch_id,
  b.batch_number,
  b.expiry_date,
  b.quantity_available,
  b.branch_id,
  m.id AS medicine_id,
  m.name AS medicine_name,
  m.generic_name,
  m.manufacturer,
  m.category,
  br.name AS branch_name,
  CASE
    WHEN b.expiry_date <= CURRENT_DATE THEN 'expired'
    WHEN b.expiry_date <= CURRENT_DATE + INTERVAL '30 days' THEN 'critical'
    WHEN b.expiry_date <= CURRENT_DATE + INTERVAL '60 days' THEN 'warning'
    WHEN b.expiry_date <= CURRENT_DATE + INTERVAL '90 days' THEN 'caution'
    ELSE 'ok'
  END AS alert_level,
  b.expiry_date - CURRENT_DATE AS days_until_expiry
FROM batches b
JOIN medicines m ON m.id = b.medicine_id
JOIN branches br ON br.id = b.branch_id
WHERE b.quantity_available > 0
  AND b.expiry_date <= CURRENT_DATE + INTERVAL '90 days'
ORDER BY b.expiry_date ASC;

-- Index for branch-scoped queries on the materialized view
CREATE UNIQUE INDEX idx_mv_expiry_batch ON mv_expiry_alerts (batch_id);
CREATE INDEX idx_mv_expiry_branch ON mv_expiry_alerts (branch_id, alert_level);

-- ==================== LOW STOCK VIEW ====================

-- Materialized view for medicines below reorder threshold
CREATE MATERIALIZED VIEW mv_low_stock AS
SELECT
  m.id AS medicine_id,
  m.name AS medicine_name,
  m.generic_name,
  m.manufacturer,
  m.category,
  m.reorder_threshold,
  b.branch_id,
  br.name AS branch_name,
  COALESCE(SUM(ba.quantity_available), 0) AS total_available,
  m.reorder_threshold - COALESCE(SUM(ba.quantity_available), 0) AS deficit
FROM medicines m
CROSS JOIN branches b
JOIN branches br ON br.id = b.id
LEFT JOIN batches ba ON ba.medicine_id = m.id
  AND ba.branch_id = b.id
  AND ba.quantity_available > 0
  AND ba.expiry_date > CURRENT_DATE
WHERE m.is_active = true
GROUP BY m.id, m.name, m.generic_name, m.manufacturer, m.category,
         m.reorder_threshold, b.branch_id, br.name
HAVING COALESCE(SUM(ba.quantity_available), 0) < m.reorder_threshold
ORDER BY (m.reorder_threshold - COALESCE(SUM(ba.quantity_available), 0)) DESC;

-- Index for branch-scoped queries
CREATE UNIQUE INDEX idx_mv_low_stock ON mv_low_stock (medicine_id, branch_id);
CREATE INDEX idx_mv_low_stock_branch ON mv_low_stock (branch_id);

-- ==================== DAILY SALES SUMMARY VIEW ====================

-- Regular view (not materialized) for real-time daily summary
CREATE OR REPLACE VIEW v_daily_sales_summary AS
SELECT
  s.branch_id,
  s.created_at::date AS sale_date,
  COUNT(DISTINCT s.id) AS total_transactions,
  SUM(s.subtotal) AS gross_sales,
  SUM(s.discount_amount) AS total_discounts,
  SUM(s.tax_amount) AS total_tax,
  SUM(s.total_amount) AS net_sales,
  COUNT(DISTINCT s.cashier_id) AS active_cashiers,
  SUM(CASE WHEN s.payment_method = 'cash' THEN s.total_amount ELSE 0 END) AS cash_total,
  SUM(CASE WHEN s.payment_method = 'card' THEN s.total_amount ELSE 0 END) AS card_total,
  SUM(CASE WHEN s.payment_method = 'upi' THEN s.total_amount ELSE 0 END) AS upi_total,
  SUM(CASE WHEN s.payment_method = 'credit' THEN s.total_amount ELSE 0 END) AS credit_total
FROM sales s
WHERE s.payment_status != 'refunded'
GROUP BY s.branch_id, s.created_at::date;

-- ==================== TOP SELLING ITEMS VIEW ====================

CREATE OR REPLACE VIEW v_top_sellers AS
SELECT
  si.medicine_id,
  m.name AS medicine_name,
  m.generic_name,
  m.category,
  s.branch_id,
  SUM(si.quantity) AS total_quantity_sold,
  SUM(si.line_total) AS total_revenue,
  COUNT(DISTINCT s.id) AS transaction_count,
  s.created_at::date AS sale_date
FROM sale_items si
JOIN sales s ON s.id = si.sale_id
JOIN medicines m ON m.id = si.medicine_id
WHERE s.payment_status != 'refunded'
GROUP BY si.medicine_id, m.name, m.generic_name, m.category,
         s.branch_id, s.created_at::date;

-- ==================== GST REPORT VIEW ====================

CREATE OR REPLACE VIEW v_gst_report AS
SELECT
  s.branch_id,
  s.created_at::date AS sale_date,
  m.hsn_code,
  si.gst_rate,
  SUM(si.quantity) AS total_quantity,
  SUM(si.unit_price * si.quantity - si.line_discount) AS taxable_value,
  SUM(ROUND((si.unit_price * si.quantity - si.line_discount) * si.gst_rate / 100, 2)) AS tax_amount,
  -- Split into CGST and SGST (equal halves for intra-state)
  SUM(ROUND((si.unit_price * si.quantity - si.line_discount) * si.gst_rate / 200, 2)) AS cgst_amount,
  SUM(ROUND((si.unit_price * si.quantity - si.line_discount) * si.gst_rate / 200, 2)) AS sgst_amount
FROM sale_items si
JOIN sales s ON s.id = si.sale_id
JOIN medicines m ON m.id = si.medicine_id
WHERE s.payment_status != 'refunded'
GROUP BY s.branch_id, s.created_at::date, m.hsn_code, si.gst_rate;

-- ==================== REFRESH FUNCTIONS ====================

-- Concurrent refresh (doesn't lock the view during refresh)
CREATE OR REPLACE FUNCTION refresh_expiry_alerts()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_expiry_alerts;
END;
$$;

CREATE OR REPLACE FUNCTION refresh_low_stock()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_low_stock;
END;
$$;

-- Convenience: refresh all materialized views
CREATE OR REPLACE FUNCTION refresh_all_views()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_expiry_alerts;
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_low_stock;
END;
$$;
