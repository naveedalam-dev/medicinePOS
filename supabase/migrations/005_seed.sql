-- ============================================================
-- Medicine Shop POS — Seed Data
-- 005_seed.sql
-- Realistic sample data for local dev/testing
-- ============================================================

-- ==================== BRANCH ====================

INSERT INTO branches (id, name, address, phone, email, gstin, drug_license_no) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'MedPlus Pharmacy - Banjara Hills', '# 8-2-293/82/A, Road No. 12, Banjara Hills, Hyderabad, Telangana 500034', '+91-40-23556789', 'banjarahills@medplus.in', '36AABCU9603R1ZM', 'TS/25/20/2024-MRR');

-- ==================== SUPPLIERS ====================

INSERT INTO suppliers (id, name, contact_person, phone, email, address, gstin, payment_terms) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'Apollo Pharmacy Distributors', 'Rajesh Kumar', '+91-9876543210', 'rajesh@apollodist.com', 'Jubilee Hills, Hyderabad', '36AABCA1234L1ZM', 'Net 30'),
  ('b0000000-0000-0000-0000-000000000002', 'Sun Pharma Wholesale', 'Priya Sharma', '+91-9876543211', 'priya@sunpharma.com', 'Secunderabad, Telangana', '36AABCS5678M1ZN', 'Net 45'),
  ('b0000000-0000-0000-0000-000000000003', 'Cipla Direct Supply', 'Arun Mehta', '+91-9876543212', 'arun@cipla.com', 'MIDC, Mumbai', '27AABCC9012N1ZO', 'Net 30'),
  ('b0000000-0000-0000-0000-000000000004', 'Dr. Reddy''s Distribution', 'Kavitha Reddy', '+91-9876543213', 'kavitha@drreddy.com', 'Ameerpet, Hyderabad', '36AABCD3456O1ZP', 'COD'),
  ('b0000000-0000-0000-0000-000000000005', 'Lupin Healthcare Supply', 'Vikram Singh', '+91-9876543214', 'vikram@lupin.com', 'Gachibowli, Hyderabad', '36AABCL7890P1ZQ', 'Net 60');

-- ==================== MEDICINES ====================
-- Real generic names, compositions, HSN codes, and GST rates per Indian pharma slabs

INSERT INTO medicines (id, name, generic_name, composition, manufacturer, category, hsn_code, gst_rate, requires_prescription, units_per_pack, unit_type, reorder_threshold) VALUES
  -- Analgesics / Antipyretics (GST 12%)
  ('c0000000-0000-0000-0000-000000000001', 'Dolo 650', 'Paracetamol', 'Paracetamol 650mg', 'Micro Labs', 'Analgesic', '30049099', 12, false, 15, 'tablet', 50),
  ('c0000000-0000-0000-0000-000000000002', 'Crocin Advance', 'Paracetamol', 'Paracetamol 500mg', 'GSK', 'Analgesic', '30049099', 12, false, 15, 'tablet', 50),
  ('c0000000-0000-0000-0000-000000000003', 'Combiflam', 'Ibuprofen + Paracetamol', 'Ibuprofen 400mg + Paracetamol 325mg', 'Sanofi', 'Analgesic', '30049099', 12, false, 20, 'tablet', 40),
  ('c0000000-0000-0000-0000-000000000004', 'Voveran SR 100', 'Diclofenac Sodium', 'Diclofenac Sodium 100mg', 'Novartis', 'Analgesic', '30049099', 12, true, 15, 'tablet', 30),

  -- Antibiotics (GST 12%)
  ('c0000000-0000-0000-0000-000000000005', 'Augmentin 625 Duo', 'Amoxicillin + Clavulanate', 'Amoxicillin 500mg + Clavulanic Acid 125mg', 'GSK', 'Antibiotic', '30041000', 12, true, 10, 'tablet', 20),
  ('c0000000-0000-0000-0000-000000000006', 'Azithral 500', 'Azithromycin', 'Azithromycin 500mg', 'Alembic', 'Antibiotic', '30041000', 12, true, 3, 'tablet', 25),
  ('c0000000-0000-0000-0000-000000000007', 'Cifran 500', 'Ciprofloxacin', 'Ciprofloxacin 500mg', 'Sun Pharma', 'Antibiotic', '30041000', 12, true, 10, 'tablet', 20),
  ('c0000000-0000-0000-0000-000000000008', 'Monocef 200', 'Cefixime', 'Cefixime 200mg', 'Aristo', 'Antibiotic', '30041000', 12, true, 10, 'tablet', 15),

  -- Antacids / GI (GST 12%)
  ('c0000000-0000-0000-0000-000000000009', 'Pan 40', 'Pantoprazole', 'Pantoprazole 40mg', 'Alkem', 'Antacid', '30049099', 12, false, 15, 'tablet', 40),
  ('c0000000-0000-0000-0000-000000000010', 'Rantac 150', 'Ranitidine', 'Ranitidine 150mg', 'J&J', 'Antacid', '30049099', 12, false, 30, 'tablet', 30),
  ('c0000000-0000-0000-0000-000000000011', 'Gelusil MPS', 'Aluminium Hydroxide + Magnesium Hydroxide', 'Al(OH)3 + Mg(OH)2 + Simethicone', 'Pfizer', 'Antacid', '30049099', 12, false, 15, 'tablet', 25),

  -- Antihistamines / Allergy (GST 12%)
  ('c0000000-0000-0000-0000-000000000012', 'Cetirizine 10mg', 'Cetirizine', 'Cetirizine Dihydrochloride 10mg', 'Cipla', 'Antihistamine', '30049099', 12, false, 10, 'tablet', 30),
  ('c0000000-0000-0000-0000-000000000013', 'Allegra 120', 'Fexofenadine', 'Fexofenadine 120mg', 'Sanofi', 'Antihistamine', '30049099', 12, false, 10, 'tablet', 20),
  ('c0000000-0000-0000-0000-000000000014', 'Montair LC', 'Montelukast + Levocetirizine', 'Montelukast 10mg + Levocetirizine 5mg', 'Cipla', 'Antihistamine', '30049099', 12, true, 15, 'tablet', 25),

  -- Antidiabetics (GST 5%)
  ('c0000000-0000-0000-0000-000000000015', 'Glycomet GP 1', 'Metformin + Glimepiride', 'Metformin 500mg + Glimepiride 1mg', 'USV', 'Antidiabetic', '30049099', 5, true, 15, 'tablet', 40),
  ('c0000000-0000-0000-0000-000000000016', 'Janumet 50/500', 'Sitagliptin + Metformin', 'Sitagliptin 50mg + Metformin 500mg', 'MSD', 'Antidiabetic', '30049099', 5, true, 15, 'tablet', 20),

  -- Antihypertensives (GST 12%)
  ('c0000000-0000-0000-0000-000000000017', 'Amlodac 5', 'Amlodipine', 'Amlodipine 5mg', 'Zydus', 'Antihypertensive', '30049099', 12, true, 15, 'tablet', 30),
  ('c0000000-0000-0000-0000-000000000018', 'Telma 40', 'Telmisartan', 'Telmisartan 40mg', 'Glenmark', 'Antihypertensive', '30049099', 12, true, 15, 'tablet', 30),
  ('c0000000-0000-0000-0000-000000000019', 'Ecosprin 75', 'Aspirin', 'Aspirin 75mg', 'USV', 'Cardiovascular', '30049099', 12, true, 14, 'tablet', 50),

  -- Vitamins & Supplements (GST 18%)
  ('c0000000-0000-0000-0000-000000000020', 'Becosules', 'B-Complex + Vitamin C', 'B-Complex with Vitamin C', 'Pfizer', 'Supplement', '21069099', 18, false, 20, 'capsule', 30),
  ('c0000000-0000-0000-0000-000000000021', 'Shelcal 500', 'Calcium + Vitamin D3', 'Calcium Carbonate 500mg + Vitamin D3 250IU', 'Torrent', 'Supplement', '21069099', 18, false, 15, 'tablet', 25),
  ('c0000000-0000-0000-0000-000000000022', 'Limcee', 'Vitamin C', 'Ascorbic Acid 500mg', 'Abbott', 'Supplement', '21069099', 18, false, 15, 'tablet', 40),

  -- Cough & Cold (GST 12%)
  ('c0000000-0000-0000-0000-000000000023', 'Benadryl Cough Syrup', 'Diphenhydramine', 'Diphenhydramine HCl 14.08mg/5ml', 'J&J', 'Cough & Cold', '30049099', 12, false, 1, 'bottle', 15),
  ('c0000000-0000-0000-0000-000000000024', 'Sinarest', 'Paracetamol + Phenylephrine + Chlorpheniramine', 'Paracetamol 500mg + Phenylephrine 10mg + CPM 2mg', 'Centaur', 'Cough & Cold', '30049099', 12, false, 15, 'tablet', 30),
  ('c0000000-0000-0000-0000-000000000025', 'Alex Cough Syrup', 'Dextromethorphan', 'Dextromethorphan 10mg/5ml', 'Glenmark', 'Cough & Cold', '30049099', 12, false, 1, 'bottle', 10),

  -- Dermatology (GST 12%)
  ('c0000000-0000-0000-0000-000000000026', 'Betnovate C', 'Betamethasone + Clioquinol', 'Betamethasone 0.1% + Clioquinol 3%', 'GSK', 'Dermatology', '30049099', 12, true, 1, 'tube', 15),
  ('c0000000-0000-0000-0000-000000000027', 'Clobetasol Cream', 'Clobetasol', 'Clobetasol Propionate 0.05%', 'Glenmark', 'Dermatology', '30049099', 12, true, 1, 'tube', 10),

  -- Eye/Ear (GST 12%)
  ('c0000000-0000-0000-0000-000000000028', 'Genteal Eye Drops', 'Hydroxypropyl Methylcellulose', 'HPMC 0.3%', 'Alcon', 'Ophthalmology', '30049099', 12, false, 1, 'bottle', 10),

  -- Controlled / Schedule H (GST 12%, requires_prescription = true)
  ('c0000000-0000-0000-0000-000000000029', 'Tramadol 50mg', 'Tramadol', 'Tramadol HCl 50mg', 'INTAS', 'Analgesic', '30049099', 12, true, 10, 'tablet', 10),
  ('c0000000-0000-0000-0000-000000000030', 'Alprazolam 0.25mg', 'Alprazolam', 'Alprazolam 0.25mg', 'Torrent', 'Anxiolytic', '30049099', 12, true, 10, 'tablet', 5);

-- ==================== BATCHES ====================
-- Mix of valid, expiring soon, and expired for testing

INSERT INTO batches (id, medicine_id, branch_id, supplier_id, batch_number, expiry_date, manufacture_date, quantity_received, quantity_available, cost_price, mrp, selling_price) VALUES
  -- Dolo 650 - multiple batches, different expiry
  ('d0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'DL650-A1', '2027-03-15', '2025-03-15', 200, 145, 18.00, 30.68, 30.68),
  ('d0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'DL650-B2', '2026-08-20', '2024-08-20', 100, 35, 18.00, 30.68, 30.68),
  ('d0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003', 'DL650-C3', '2026-07-20', '2024-07-20', 50, 12, 18.00, 30.68, 30.68), -- EXPIRED for testing

  -- Crocin Advance
  ('d0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'CRO500-A1', '2027-06-30', '2025-06-30', 150, 120, 14.00, 25.70, 25.70),

  -- Combiflam
  ('d0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'CMB-A1', '2027-01-15', '2025-07-15', 100, 78, 22.00, 38.41, 38.41),

  -- Voveran SR 100
  ('d0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'VOV100-A1', '2027-09-30', '2025-09-30', 80, 65, 35.00, 68.50, 68.50),

  -- Augmentin 625
  ('d0000000-0000-0000-0000-000000000007', 'c0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'AUG625-A1', '2026-12-31', '2025-06-30', 60, 42, 120.00, 228.25, 228.25),

  -- Azithral 500
  ('d0000000-0000-0000-0000-000000000008', 'c0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003', 'AZI500-A1', '2027-04-30', '2025-10-30', 100, 88, 45.00, 89.60, 89.60),

  -- Cifran 500
  ('d0000000-0000-0000-0000-000000000009', 'c0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'CIF500-A1', '2027-08-15', '2025-08-15', 50, 38, 28.00, 52.60, 52.60),

  -- Pan 40
  ('d0000000-0000-0000-0000-000000000010', 'c0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000004', 'PAN40-A1', '2026-09-15', '2024-09-15', 200, 5, 18.00, 33.50, 33.50),  -- Expiring soon & low stock
  ('d0000000-0000-0000-0000-000000000011', 'c0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000004', 'PAN40-B2', '2028-01-31', '2026-01-31', 150, 150, 18.00, 33.50, 33.50),

  -- Cetirizine
  ('d0000000-0000-0000-0000-000000000012', 'c0000000-0000-0000-0000-000000000012', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003', 'CET10-A1', '2027-12-31', '2025-12-31', 300, 250, 5.00, 10.50, 10.50),

  -- Glycomet GP 1 (5% GST)
  ('d0000000-0000-0000-0000-000000000013', 'c0000000-0000-0000-0000-000000000015', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000004', 'GLY1-A1', '2027-10-30', '2025-10-30', 120, 95, 42.00, 82.40, 82.40),

  -- Becosules (18% GST)
  ('d0000000-0000-0000-0000-000000000014', 'c0000000-0000-0000-0000-000000000020', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000005', 'BEC-A1', '2027-11-30', '2025-11-30', 100, 72, 12.00, 22.10, 22.10),

  -- Benadryl (bottle)
  ('d0000000-0000-0000-0000-000000000015', 'c0000000-0000-0000-0000-000000000023', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'BEN-A1', '2027-05-31', '2025-05-31', 40, 28, 52.00, 99.00, 99.00),

  -- Montair LC
  ('d0000000-0000-0000-0000-000000000016', 'c0000000-0000-0000-0000-000000000014', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003', 'MLC-A1', '2027-07-31', '2025-07-31', 60, 48, 55.00, 109.50, 109.50),

  -- Amlodac 5
  ('d0000000-0000-0000-0000-000000000017', 'c0000000-0000-0000-0000-000000000017', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000004', 'AML5-A1', '2028-02-28', '2026-02-28', 90, 82, 15.00, 28.90, 28.90),

  -- Ecosprin 75
  ('d0000000-0000-0000-0000-000000000018', 'c0000000-0000-0000-0000-000000000019', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000004', 'ECO75-A1', '2028-06-30', '2026-06-30', 200, 180, 3.50, 6.72, 6.72),

  -- Shelcal 500 (18% GST)
  ('d0000000-0000-0000-0000-000000000019', 'c0000000-0000-0000-0000-000000000021', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000005', 'SHE500-A1', '2027-09-30', '2025-09-30', 80, 55, 38.00, 72.50, 72.50),

  -- Betnovate C (tube)
  ('d0000000-0000-0000-0000-000000000020', 'c0000000-0000-0000-0000-000000000026', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'BET-C-A1', '2027-03-31', '2025-09-30', 30, 22, 42.00, 78.00, 78.00),

  -- Tramadol (controlled)
  ('d0000000-0000-0000-0000-000000000021', 'c0000000-0000-0000-0000-000000000029', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'TRM50-A1', '2027-12-31', '2025-12-31', 30, 25, 15.00, 30.40, 30.40),

  -- Alprazolam (controlled)
  ('d0000000-0000-0000-0000-000000000022', 'c0000000-0000-0000-0000-000000000030', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'ALP25-A1', '2027-06-30', '2025-12-31', 20, 18, 8.00, 16.50, 16.50);

-- ==================== CUSTOMERS ====================

INSERT INTO customers (id, branch_id, full_name, phone, email, loyalty_points, credit_balance) VALUES
  ('e0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Ramesh Krishnamurthy', '+91-9988776655', 'ramesh.k@gmail.com', 120, 0),
  ('e0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Fatima Begum', '+91-9988776656', NULL, 45, 250.00),
  ('e0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Suresh Reddy', '+91-9988776657', 'suresh.r@yahoo.com', 200, 0),
  ('e0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'Lakshmi Devi', '+91-9988776658', NULL, 0, 0),
  ('e0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'Mohammed Irfan', '+91-9988776659', 'irfan.m@outlook.com', 85, 500.00);

-- Note: Staff records are created AFTER auth.users are set up.
-- In development, create users via Supabase Auth dashboard, then insert staff records:
--
-- INSERT INTO staff (id, branch_id, full_name, role, phone, email) VALUES
--   ('<owner-auth-uuid>', 'a0000000-0000-0000-0000-000000000001', 'Naveed (Owner)', 'owner', '+91-9900001111', 'owner@medplus.in'),
--   ('<manager-auth-uuid>', 'a0000000-0000-0000-0000-000000000001', 'Amit Patel', 'manager', '+91-9900002222', 'manager@medplus.in'),
--   ('<pharmacist-auth-uuid>', 'a0000000-0000-0000-0000-000000000001', 'Dr. Sneha Rao', 'pharmacist', '+91-9900003333', 'pharmacist@medplus.in'),
--   ('<cashier-auth-uuid>', 'a0000000-0000-0000-0000-000000000001', 'Ravi Kumar', 'cashier', '+91-9900004444', 'cashier@medplus.in');
