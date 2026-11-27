-- Seed file for advanced SitePilot modules
USE construction_db;

-- 1. Vendors
INSERT INTO vendors (id, vendor_name, category, contact_person, phone, gst_number, city, rating, pending_dues) VALUES
(1, 'UltraTech Cements Ltd', 'Cement Supply', 'Rajeev Agrawal', '+91 98260 11223', '23AABCU1234F1Z1', 'Indore', 4.8, 450000.00),
(2, 'Tata Tiscon Distributors', 'Steel / Rebars', 'Sunil Mittal', '+91 98261 44556', '23AABCT9988G2Z3', 'Indore', 4.9, 1250000.00),
(3, 'Narmada Aggregate Supplies', 'Sand & Crushed Aggregates', 'Dharmendra Yadav', '+91 94250 88990', '23AABCN5544H3Z5', 'Dewas', 4.5, 85000.00),
(4, 'Siporex AAC India', 'Bricks & Blocks', 'Kailash Chouhan', '+91 98263 77112', '23AABCS3322K4Z7', 'Bhopal', 4.7, 180000.00),
(5, 'Polycab Electricals Depot', 'Cables & Electrics', 'Ravi Kant', '+91 98264 99001', '23AABCP1199M5Z8', 'Indore', 4.6, 95000.00)
ON DUPLICATE KEY UPDATE vendor_name=VALUES(vendor_name);

-- 2. Purchase Orders
INSERT INTO purchase_orders (id, po_number, project_id, vendor_id, items_summary, total_amount, status, approval_by, delivery_date, notes) VALUES
(1, 'PO-2026-081', 1, 1, 'UltraTech 53G Cement (1,200 Bags)', 468000.00, 'APPROVED', 'Mohit Patidar (Owner)', '2026-11-20', 'Urgent pour requirement for 5th floor slab'),
(2, 'PO-2026-080', 1, 2, 'Fe550D TMT 16mm Rebars (25 Tons)', 1612500.00, 'DISPATCHED', 'Mohit Patidar (Owner)', '2026-11-22', 'Test certificates required on delivery'),
(3, 'PO-2026-079', 2, 3, 'River Coarse Sand (80 Brass)', 416000.00, 'PENDING_APPROVAL', 'Awaiting Owner Sign', '2026-11-27', 'Delivery at Arera Hills Bhopal site'),
(4, 'PO-2026-078', 3, 5, 'FR PVC Conduits & High Tension Cables', 185000.00, 'APPROVED', 'Mohit Patidar (Owner)', '2026-11-18', 'Approved as per electrical spec sheet')
ON DUPLICATE KEY UPDATE po_number=VALUES(po_number);

-- 3. Daily Site Activity (DSR)
INSERT INTO daily_site_activity (id, project_id, activity_date, shift, work_area, tasks_performed, materials_consumed, manpower_count, engineer_incharge) VALUES
(1, 1, CURDATE(), 'DAY', 'Tower A - 5th Floor Slab', 'Reinforcement binding & conduit placing completed. Ready for concrete pour.', 'Cement: 250 bags, Steel: 4.5 tons', 38, 'Er. Ankit Sharma'),
(2, 2, CURDATE(), 'DAY', 'Block 2 External Wing', 'Exterior plaster base coat application and curing.', 'River Sand: 4 brass, PPC Cement: 40 bags', 24, 'Er. Neeraj Verma'),
(3, 4, CURDATE(), 'DAY', 'Warehouse Bay 3 & 4', 'Pre-engineered steel portal erection and anchor bolting.', 'Anchor bolts: 120 sets, Diesel: 60 Litres', 18, 'Er. Sunil Chouhan')
ON DUPLICATE KEY UPDATE work_area=VALUES(work_area);

-- 4. Project Tasks & Gantt Timeline
INSERT INTO project_tasks (id, project_id, task_name, start_date, end_date, progress_percent, assigned_to, priority, status) VALUES
(1, 1, 'Substructure & Foundation Footing', '2025-01-15', '2025-04-30', 100, 'Apex Civil Team', 'HIGH', 'COMPLETED'),
(2, 1, 'Tower Superstructure RCC (Floors 1-6)', '2025-05-01', '2026-03-31', 85, 'Apex Structural Dept', 'CRITICAL', 'IN_PROGRESS'),
(3, 1, 'Facade Glazing & Curtain Wall Installation', '2026-04-01', '2026-09-30', 10, 'Glass Tech Contractors', 'MEDIUM', 'TODO'),
(4, 2, 'Foundation & Basement Retaining Walls', '2025-06-20', '2025-10-15', 100, 'Shree Ram Foundation Wing', 'HIGH', 'COMPLETED'),
(5, 2, 'Brick Masonry & Internal Plastering', '2025-10-20', '2026-05-15', 60, 'Shree Ram Finishing Wing', 'MEDIUM', 'IN_PROGRESS')
ON DUPLICATE KEY UPDATE task_name=VALUES(task_name);

-- 5. BOQ & Estimates
INSERT INTO boq_estimates (id, project_id, item_code, description, unit, estimated_qty, actual_qty, unit_rate, status) VALUES
(1, 1, 'BOQ-RCC-01', 'M30 Grade Design Mix Concrete for Beams and Slabs', 'Cu.M', 1800.00, 1540.00, 5800.00, 'ON_TRACK'),
(2, 1, 'BOQ-STL-02', 'High Yield Strength Deformed Fe550D Steel Bars', 'Tons', 320.00, 290.00, 64500.00, 'ON_TRACK'),
(3, 1, 'BOQ-BRK-03', 'AAC Lightweight Block Masonry in 1:4 Cement Mortar', 'Cu.M', 850.00, 920.00, 3200.00, 'OVER_BUDGET'),
(4, 2, 'BOQ-PLT-04', 'Double Coat External Sand-Faced Plaster (20mm thick)', 'Sq.M', 4500.00, 2800.00, 240.00, 'ON_TRACK')
ON DUPLICATE KEY UPDATE item_code=VALUES(item_code);

-- 6. Cash Book (Petty Cash)
INSERT INTO cash_book (id, project_id, entry_date, type, amount, category, recipient_payer, voucher_no, notes) VALUES
(1, 1, CURDATE(), 'OUTFLOW', 4500.00, 'Site Refreshments & Labour Water', 'Indore Pure Water Supply', 'VOUCH-PETTY-01', 'Daily drinking water tanker delivery'),
(2, 1, CURDATE(), 'OUTFLOW', 1850.00, 'Hardware & Fasteners', 'Laxmi Hardware Super Corridor', 'VOUCH-PETTY-02', 'Binding wire, nails and cutting discs'),
(3, 1, CURDATE(), 'INFLOW', 50000.00, 'Head Office Imprest Float', 'Mohit Patidar (Owner Transfer)', 'IMPREST-2026-08', 'Weekly site petty cash imprest fund replenishment')
ON DUPLICATE KEY UPDATE voucher_no=VALUES(voucher_no);

-- 7. Safety Inspections
INSERT INTO safety_inspections (id, project_id, inspection_date, inspector_name, category, status, findings, corrective_action) VALUES
(1, 1, CURDATE(), 'Er. Rajiv Saxena', 'PPE_COMPLIANCE', 'PASSED', 'All 48 workers equipped with ISI helmets and safety boots on floor 5.', 'None needed.'),
(2, 1, CURDATE(), 'Er. Rajiv Saxena', 'SCAFFOLDING', 'MINOR_SNAG', 'Edge protection toe boards missing on eastern external scaffold.', 'Issued contractor notice to install within 4 hours.'),
(3, 2, CURDATE(), 'Er. Sunil Chouhan', 'ELECTRICAL_SAFETY', 'PASSED', 'Earth leakage circuit breakers (ELCB) tested and operational at main DB box.', 'Regular weekly check logged.')
ON DUPLICATE KEY UPDATE inspector_name=VALUES(inspector_name);

-- 8. Documents
INSERT INTO documents (id, project_id, doc_title, doc_category, file_path, uploaded_by, status, expiry_date) VALUES
(1, 1, 'Town & Country Planning Approved Sanction Drawing', 'Municipal Sanction', 'uploads/skyline_sanction_tncp.pdf', 'Mohit Patidar', 'ACTIVE', '2029-03-31'),
(2, 1, 'MP Pollution Control Board (MPPCB) Consent to Establish', 'Environmental NOC', 'uploads/mppcb_noc_indore.pdf', 'Mohit Patidar', 'ACTIVE', '2027-12-31'),
(3, 1, 'Fire Safety Provisional NOC', 'Fire Safety', 'uploads/fire_noc_tower_a.pdf', 'Er. Ankit Sharma', 'PENDING_RENEWAL', '2026-12-15')
ON DUPLICATE KEY UPDATE doc_title=VALUES(doc_title);
