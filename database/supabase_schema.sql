-- SitePilot Master Database for Supabase (PostgreSQL)
-- Compatible with Supabase SQL Editor

DROP TABLE IF EXISTS "approvals" CASCADE;
DROP TABLE IF EXISTS "boq_estimates" CASCADE;
DROP TABLE IF EXISTS "cash_book" CASCADE;
DROP TABLE IF EXISTS "client_invoices" CASCADE;
DROP TABLE IF EXISTS "daily_gang_muster" CASCADE;
DROP TABLE IF EXISTS "daily_progress_reports" CASCADE;
DROP TABLE IF EXISTS "daily_site_activity" CASCADE;
DROP TABLE IF EXISTS "documents" CASCADE;
DROP TABLE IF EXISTS "equipment" CASCADE;
DROP TABLE IF EXISTS "equipment_breakdown_logs" CASCADE;
DROP TABLE IF EXISTS "equipment_diesel_logs" CASCADE;
DROP TABLE IF EXISTS "expenses" CASCADE;
DROP TABLE IF EXISTS "labour_attendance" CASCADE;
DROP TABLE IF EXISTS "labour_gangs" CASCADE;
DROP TABLE IF EXISTS "materials" CASCADE;
DROP TABLE IF EXISTS "project_tasks" CASCADE;
DROP TABLE IF EXISTS "projects" CASCADE;
DROP TABLE IF EXISTS "purchase_orders" CASCADE;
DROP TABLE IF EXISTS "retention_deposits" CASCADE;
DROP TABLE IF EXISTS "safety_inspections" CASCADE;
DROP TABLE IF EXISTS "site_staff" CASCADE;
DROP TABLE IF EXISTS "staff_attendance" CASCADE;
DROP TABLE IF EXISTS "staff_payroll" CASCADE;
DROP TABLE IF EXISTS "subcontractor_measurements" CASCADE;
DROP TABLE IF EXISTS "vendors" CASCADE;

CREATE TABLE "approvals" (
  "id" SERIAL PRIMARY KEY,
  "req_code" VARCHAR(50) NOT NULL,
  "project_id" INTEGER NOT NULL,
  "request_type" VARCHAR(100) NOT NULL,
  "title" VARCHAR(200) NOT NULL,
  "submitted_by" VARCHAR(100) NOT NULL,
  "amount" DECIMAL(15,2) NOT NULL DEFAULT '0.00',
  "vendor_payee" VARCHAR(150),
  "purpose" TEXT,
  "priority" TEXT DEFAULT 'MEDIUM',
  "status" TEXT DEFAULT 'PENDING',
  "action_by" VARCHAR(100),
  "action_at" TIMESTAMP,
  "action_remarks" TEXT,
  "reference_id" VARCHAR(50),
  "reference_type" VARCHAR(50),
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "approvals" ("id", "req_code", "project_id", "request_type", "title", "submitted_by", "amount", "vendor_payee", "purpose", "priority", "status", "action_by", "action_at", "action_remarks", "reference_id", "reference_type", "created_at") VALUES
  (1, 'APP-104', 1, 'Contractor RA Bill', 'Contractor RA Bill #04 - 4th Floor Slab', 'Er. Rajesh Verma (Project Manager)', '850000.00', 'Apex Civil Group', '4th Floor Slab completion running account bill with steel certification', 'HIGH', 'PENDING', NULL, NULL, NULL, NULL, NULL, '2026-11-27 16:08:22'),
  (2, 'APP-103', 1, 'Emergency Site Fuel', 'Emergency Diesel & Generator Fuel Supply', 'Suresh Patel (Site Supervisor)', '48000.00', 'Bharat Petroleum Depot', '300 Litres HSD for concrete pump and tower crane generator backup', 'CRITICAL', 'PENDING', NULL, NULL, NULL, NULL, NULL, '2026-11-27 16:08:22'),
  (3, 'APP-102', 2, 'Material Procurement', 'Flyash Bricks Procurement - 40,000 Batch', 'Er. Rajesh Verma (Project Manager)', '320000.00', 'Narmada Eco Bricks', '40,000 Bricks batch delivery for external peripheral wall masonry', 'MEDIUM', 'APPROVED', 'Mohit Patidar (Executive Owner)', '2026-11-26 14:30:00', 'Rates verified against agreed vendor contract. Disbursed.', NULL, NULL, '2026-11-27 16:08:22'),
  (4, 'APP-101', 2, 'Subcontractor Advance', 'Plumbing Subcontractor Mobilization Advance', 'Er. Ankit Sharma (Site Incharge)', '150000.00', 'Mahakal Piping Solutions', 'Mobilization advance for underground drainage layout & pipeline trenching', 'HIGH', 'APPROVED', 'Mohit Patidar (Owner)', '2026-11-27 16:12:05', 'Digitally authorized and released for disbursement.', NULL, NULL, '2026-11-27 16:08:22');

CREATE TABLE "boq_estimates" (
  "id" SERIAL PRIMARY KEY,
  "project_id" INTEGER NOT NULL,
  "item_code" VARCHAR(50),
  "description" TEXT NOT NULL,
  "category" VARCHAR(50) DEFAULT 'General',
  "unit" VARCHAR(20) NOT NULL,
  "estimated_qty" DECIMAL(12,2) NOT NULL DEFAULT '0.00',
  "actual_qty" DECIMAL(12,2) NOT NULL DEFAULT '0.00',
  "unit_rate" DECIMAL(12,2) NOT NULL DEFAULT '0.00',
  "total_estimated" DECIMAL(15,2),
  "total_actual" DECIMAL(15,2),
  "status" TEXT DEFAULT 'ON_TRACK',
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "boq_estimates" ("id", "project_id", "item_code", "description", "category", "unit", "estimated_qty", "actual_qty", "unit_rate", "total_estimated", "total_actual", "status", "created_at") VALUES
  (1, 1, 'BOQ-RCC-01', 'M30 Grade Design Mix Concrete for Beams and Slabs', 'Concrete', 'Cu.M', '1800.00', '1540.00', '5800.00', '10440000.00', '8932000.00', 'ON_TRACK', '2026-11-26 12:51:31'),
  (2, 1, 'BOQ-STL-02', 'High Yield Strength Deformed Fe550D Steel Bars', 'Steel', 'Tons', '320.00', '290.00', '64500.00', '20640000.00', '18705000.00', 'ON_TRACK', '2026-11-26 12:51:31'),
  (3, 1, 'BOQ-BRK-03', 'AAC Lightweight Block Masonry in 1:4 Cement Mortar', 'Masonry', 'Cu.M', '850.00', '920.00', '3200.00', '2720000.00', '2944000.00', 'OVER_BUDGET', '2026-11-26 12:51:31'),
  (4, 2, 'BOQ-PLT-04', 'Double Coat External Sand-Faced Plaster (20mm thick)', 'Finishing', 'Sq.M', '4500.00', '2800.00', '240.00', '1080000.00', '672000.00', 'ON_TRACK', '2026-11-26 12:51:31');

CREATE TABLE "cash_book" (
  "id" SERIAL PRIMARY KEY,
  "project_id" INTEGER,
  "entry_date" DATE NOT NULL,
  "type" TEXT NOT NULL,
  "amount" DECIMAL(12,2) NOT NULL,
  "category" VARCHAR(100) NOT NULL,
  "recipient_payer" VARCHAR(150) NOT NULL,
  "incharge_name" VARCHAR(150),
  "voucher_no" VARCHAR(50),
  "bill_no" VARCHAR(100),
  "payment_mode" TEXT DEFAULT 'CASH',
  "notes" TEXT,
  "status" TEXT DEFAULT 'VERIFIED',
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "cash_book" ("id", "project_id", "entry_date", "type", "amount", "category", "recipient_payer", "incharge_name", "voucher_no", "bill_no", "payment_mode", "notes", "status", "created_at") VALUES
  (1, 1, '2026-11-26', 'OUTFLOW', '4500.00', 'Site Refreshments & Labour Water', 'Indore Pure Water Supply', NULL, 'VOUCH-PETTY-01', NULL, 'CASH', 'Daily drinking water tanker delivery', 'VERIFIED', '2026-11-26 12:51:31'),
  (2, 1, '2026-11-26', 'OUTFLOW', '1850.00', 'Hardware & Fasteners', 'Laxmi Hardware Super Corridor', NULL, 'VOUCH-PETTY-02', NULL, 'CASH', 'Binding wire, nails and cutting discs', 'VERIFIED', '2026-11-26 12:51:31'),
  (3, 1, '2026-11-26', 'INFLOW', '50000.00', 'Head Office Imprest Float', 'Mohit Patidar (Owner Transfer)', NULL, 'IMPREST-2026-08', NULL, 'CASH', 'Weekly site petty cash imprest fund replenishment', 'VERIFIED', '2026-11-26 12:51:31'),
  (5, 1, '2026-11-27', 'OUTFLOW', '920.00', 'Site Tea & Refreshments', 'Sharma Tea Stall & Canteen', 'Er. Rajesh Verma', 'PETTY-2026-004', 'CASH-MEMO-8812', 'UPI', 'Worker tea and snacks during night raft slab concreting.', 'VERIFIED', '2026-11-27 18:22:36'),
  (6, 1, '2026-11-27', 'OUTFLOW', '3200.00', 'Local Tempo Cartage', 'Shree Ram Freight / Tempo Service', 'Er. Rajesh Verma', 'PETTY-2026-005', 'LR-77192', 'CASH', 'Emergency transport of scaffolding clamps from local depot.', 'VERIFIED', '2026-11-27 18:22:36'),
  (7, 2, '2026-11-27', 'INFLOW', '25000.00', 'Head Office Imprest Float', 'Central Accounts Transfer (RTGS)', 'Er. Manoj Verma', 'IMPREST-2026-09', 'UTR-HDFC09281', 'BANK_TRANSFER', 'Initial site petty cash float sanction for Project B foundation phase.', 'VERIFIED', '2026-11-27 18:22:36'),
  (8, 2, '2026-11-27', 'OUTFLOW', '1450.00', 'Medical & Safety Kit Refill', 'Apollo Pharmacy Super Corridor', 'Er. Manoj Verma', 'PETTY-2026-006', 'APL-INV-4412', 'UPI', 'Dressing bandages, antiseptic dettol, burnol, pain relief spray.', 'VERIFIED', '2026-11-27 18:22:36'),
  (9, 1, '2026-11-27', 'OUTFLOW', '650.00', 'Emergency Photostat & Blueprints', 'Sai Xerox Center Super Corridor', 'Er. Rajesh Verma', 'PETTY-TEST-007', 'INV-SAI-1102', 'UPI', 'Laminated structure layout drawings for site engineer handover.', 'VERIFIED', '2026-11-27 18:33:46');

CREATE TABLE "client_invoices" (
  "id" SERIAL PRIMARY KEY,
  "invoice_no" VARCHAR(60) NOT NULL,
  "bill_type" TEXT DEFAULT 'RA_BILL',
  "ra_bill_number" VARCHAR(30) DEFAULT 'RA-01',
  "project_id" INTEGER NOT NULL,
  "client_name" VARCHAR(150) NOT NULL,
  "client_gstin" VARCHAR(30) DEFAULT '23AAACH7409R1ZZ',
  "billing_period_start" DATE,
  "billing_period_end" DATE,
  "invoice_date" DATE NOT NULL,
  "due_date" DATE,
  "gross_work_done" DECIMAL(15,2) NOT NULL DEFAULT '0.00',
  "retention_percent" DECIMAL(5,2) DEFAULT '5.00',
  "retention_amount" DECIMAL(15,2) DEFAULT '0.00',
  "tds_percent" DECIMAL(5,2) DEFAULT '2.00',
  "tds_amount" DECIMAL(15,2) DEFAULT '0.00',
  "net_taxable_amount" DECIMAL(15,2) NOT NULL DEFAULT '0.00',
  "gst_rate" DECIMAL(5,2) DEFAULT '18.00',
  "cgst_amount" DECIMAL(15,2) DEFAULT '0.00',
  "sgst_amount" DECIMAL(15,2) DEFAULT '0.00',
  "igst_amount" DECIMAL(15,2) DEFAULT '0.00',
  "total_invoice_amount" DECIMAL(15,2) NOT NULL DEFAULT '0.00',
  "paid_amount" DECIMAL(15,2) DEFAULT '0.00',
  "payment_status" TEXT DEFAULT 'UNPAID',
  "work_scope_summary" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "client_invoices" ("id", "invoice_no", "bill_type", "ra_bill_number", "project_id", "client_name", "client_gstin", "billing_period_start", "billing_period_end", "invoice_date", "due_date", "gross_work_done", "retention_percent", "retention_amount", "tds_percent", "tds_amount", "net_taxable_amount", "gst_rate", "cgst_amount", "sgst_amount", "igst_amount", "total_invoice_amount", "paid_amount", "payment_status", "work_scope_summary", "created_at") VALUES
  (1, 'RA/2026/01/SKYLN', 'RA_BILL', 'RA-04', 1, 'Skyline Infra Corp', '23AABCS1429P1ZK', '2026-01-01', '2026-01-31', '2026-02-02', '2026-02-25', '25000000.00', '5.00', '1250000.00', '2.00', '500000.00', '23250000.00', '18.00', '2092500.00', '2092500.00', '0.00', '27435000.00', '27435000.00', 'PAID', 'Tower A 8th Floor slab casting, shuttering, and reinforcement completion milestone certificate.', '2026-11-27 16:33:09'),
  (2, 'RA/2026/02/SKYLN', 'RA_BILL', 'RA-05', 1, 'Skyline Infra Corp', '23AABCS1429P1ZK', '2026-02-01', '2026-02-28', '2026-03-03', '2026-03-25', '18500000.00', '5.00', '925000.00', '2.00', '370000.00', '17205000.00', '18.00', '1548450.00', '1548450.00', '0.00', '20301900.00', '15000000.00', 'PARTIALLY_PAID', 'Tower A 9th Floor RCC beams casting and outer brickwork lintel level inspection bill.', '2026-11-27 16:33:09'),
  (3, 'RA/2026/03/HRZN', 'RA_BILL', 'RA-02', 2, 'Horizon Realty Group', '23AABCH8841M1ZY', '2026-02-15', '2026-03-15', '2026-03-20', '2026-04-10', '14000000.00', '5.00', '700000.00', '2.00', '280000.00', '13020000.00', '18.00', '1171800.00', '1171800.00', '0.00', '15363600.00', '0.00', 'UNPAID', 'Substructure foundation, boundary wall piling, and stormwater drainage installation.', '2026-11-27 16:33:09'),
  (4, 'INV/2026/ADV/METRO', 'MOBILIZATION_ADVANCE', 'ADV-01', 3, 'MP Metro Rail Corp', '23MPMRT0099Q1Z4', '2026-01-10', '2026-01-20', '2026-01-25', '2026-02-15', '35000000.00', '0.00', '0.00', '2.00', '700000.00', '34300000.00', '18.00', '3087000.00', '3087000.00', '0.00', '40474000.00', '40474000.00', 'PAID', 'Initial mobilization advance billing against bank guarantee submission as per contract clause 14.2.', '2026-11-27 16:33:09');

CREATE TABLE "daily_gang_muster" (
  "id" SERIAL PRIMARY KEY,
  "muster_code" VARCHAR(60) NOT NULL,
  "gang_id" INTEGER NOT NULL,
  "project_id" INTEGER NOT NULL,
  "muster_date" DATE NOT NULL,
  "shift_timing" TEXT DEFAULT 'DAY_SHIFT',
  "present_count" INTEGER NOT NULL DEFAULT '0',
  "absent_count" INTEGER NOT NULL DEFAULT '0',
  "half_day_count" INTEGER NOT NULL DEFAULT '0',
  "overtime_hours" DECIMAL(6,2) DEFAULT '0.00',
  "total_day_wage" DECIMAL(15,2) NOT NULL DEFAULT '0.00',
  "payment_status" TEXT DEFAULT 'PENDING',
  "work_zone" VARCHAR(150),
  "supervisor_incharge" VARCHAR(100),
  "remarks" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "daily_gang_muster" ("id", "muster_code", "gang_id", "project_id", "muster_date", "shift_timing", "present_count", "absent_count", "half_day_count", "overtime_hours", "total_day_wage", "payment_status", "work_zone", "supervisor_incharge", "remarks", "created_at") VALUES
  (1, 'MUSTER-20261127-01', 1, 1, '2026-11-27', 'DAY_SHIFT', 17, 1, 0, '0.00', '12750.00', 'PENDING', 'Tower A - 8th Floor Slab', 'Er. Rajesh Verma', 'Beam shuttering completed on schedule.', '2026-11-27 17:08:03'),
  (2, 'MUSTER-20261127-02', 2, 1, '2026-11-27', 'DAY_SHIFT', 24, 1, 0, '8.00', '16960.00', 'APPROVED', 'Tower A - Outer Brickwork Lintel', 'Er. Rajesh Verma', 'Concrete pump gang pour completed.', '2026-11-27 17:08:03'),
  (3, 'MUSTER-20261127-03', 3, 2, '2026-11-27', 'DAY_SHIFT', 13, 1, 0, '0.00', '9360.00', 'DISBURSED', 'Block C - Internal Partition Walls', 'Er. Vikas Sharma', 'Weekly gang disbursement cleared.', '2026-11-27 17:08:03');

CREATE TABLE "daily_progress_reports" (
  "id" SERIAL PRIMARY KEY,
  "project_id" INTEGER NOT NULL,
  "report_date" DATE NOT NULL,
  "weather" VARCHAR(50) DEFAULT 'Clear / Sunny',
  "milestone_activity" VARCHAR(150),
  "work_description" TEXT,
  "progress_percent_achieved" INTEGER DEFAULT '0',
  "issues_or_delays" TEXT,
  "supervisor_name" VARCHAR(100),
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "daily_progress_reports" ("id", "project_id", "report_date", "weather", "milestone_activity", "work_description", "progress_percent_achieved", "issues_or_delays", "supervisor_name", "created_at") VALUES
  (1, 1, '2026-11-26', 'Clear / Sunny', 'Tower A - 9th Floor Slab Casting', 'Poured 110 cubic meters of M35 grade concrete. Shuttering and electrical conduits inspected by structural engineer.', 85, 'None. Work moving as per baseline schedule.', 'Er. Ankit Sharma (Site Incharge)', '2026-11-26 12:41:02'),
  (2, 2, '2026-11-26', 'Clear / Sunny', 'Block B - Facade Glazing & External Plaster', 'Installed double-glazed aluminium panels on east wing facade. Internal MEP conduit routing 80% done.', 60, 'None. On Track.', 'Er. Neeraj Verma', '2026-11-26 12:41:02'),
  (3, 3, '2026-11-26', 'Partly Cloudy', 'Pier P-14 Reinforcement & Shuttering', 'Pier cap steel reinforcement tying in progress. Awaiting clearance from utility line authority.', 35, 'Delayed: Underground pipeline relocation pending from municipal dept.', 'Er. Rajesh Chouhan', '2026-11-26 12:41:02'),
  (4, 4, '2026-11-26', 'Clear / Sunny', 'Warehouse Shed 3 - Pre-Engineered Roofing', 'Completed insulated PUF sandwich panel roofing. Floor epoxy leveling and road paving commenced.', 90, 'None. Almost Complete, handover next week.', 'Er. Vikas Malviya', '2026-11-26 12:41:02');

CREATE TABLE "daily_site_activity" (
  "id" SERIAL PRIMARY KEY,
  "project_id" INTEGER,
  "title" VARCHAR(200),
  "activity_date" DATE NOT NULL,
  "shift" TEXT DEFAULT 'DAY',
  "work_area" VARCHAR(150),
  "tasks_performed" TEXT NOT NULL,
  "materials_consumed" TEXT,
  "manpower_count" INTEGER DEFAULT '0',
  "engineer_incharge" VARCHAR(100),
  "weather" VARCHAR(50) DEFAULT 'Clear / Sunny',
  "machinery_used" TEXT,
  "contractor_agency" VARCHAR(150),
  "status" VARCHAR(50) DEFAULT 'Completed',
  "notes" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "daily_site_activity" ("id", "project_id", "title", "activity_date", "shift", "work_area", "tasks_performed", "materials_consumed", "manpower_count", "engineer_incharge", "weather", "machinery_used", "contractor_agency", "status", "notes", "created_at") VALUES
  (1, 1, '5th Floor Slab Rebar & Conduits', '2026-11-26', 'DAY', 'Tower A - 5th Floor Slab', 'Reinforcement binding & conduit placing completed. Ready for concrete pour.', 'Cement: 250 bags, Steel: 4.5 tons', 38, 'Er. Ankit Sharma', 'Clear / Sunny', NULL, NULL, 'Completed', NULL, '2026-11-26 12:51:31'),
  (2, 2, 'Block 2 External Plaster & Curing', '2026-11-26', 'DAY', 'Block 2 External Wing', 'Exterior plaster base coat application and curing.', 'River Sand: 4 brass, PPC Cement: 40 bags', 24, 'Er. Neeraj Verma', 'Clear / Sunny', NULL, NULL, 'Completed', NULL, '2026-11-26 12:51:31'),
  (3, 4, NULL, '2026-11-26', 'DAY', 'Warehouse Bay 3 & 4', 'Pre-engineered steel portal erection and anchor bolting.', 'Anchor bolts: 120 sets, Diesel: 60 Litres', 18, 'Er. Sunil Chouhan', 'Clear / Sunny', NULL, NULL, 'Completed', NULL, '2026-11-26 12:51:31');

CREATE TABLE "documents" (
  "id" SERIAL PRIMARY KEY,
  "project_id" INTEGER,
  "doc_title" VARCHAR(150) NOT NULL,
  "doc_category" VARCHAR(100) DEFAULT 'Permit/NOC',
  "file_path" VARCHAR(255),
  "version" VARCHAR(50) DEFAULT 'Rev 1.0',
  "file_type" VARCHAR(50) DEFAULT 'PDF / DWG',
  "file_size" VARCHAR(50) DEFAULT '5.2 MB',
  "description" TEXT,
  "uploaded_by" VARCHAR(100) DEFAULT 'Mohit Patidar',
  "status" TEXT DEFAULT 'ACTIVE',
  "expiry_date" DATE,
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "documents" ("id", "project_id", "doc_title", "doc_category", "file_path", "version", "file_type", "file_size", "description", "uploaded_by", "status", "expiry_date", "created_at") VALUES
  (1, 1, 'Town & Country Planning Approved Sanction Drawing', 'Municipal Sanction', 'uploads/skyline_sanction_tncp.pdf', 'Rev 1.0', 'PDF / DWG', '5.2 MB', NULL, 'Mohit Patidar', 'ACTIVE', '2029-03-31', '2026-11-26 12:51:31'),
  (2, 1, 'MP Pollution Control Board (MPPCB) Consent to Establish', 'Environmental NOC', 'uploads/mppcb_noc_indore.pdf', 'Rev 1.0', 'PDF / DWG', '5.2 MB', NULL, 'Mohit Patidar', 'ACTIVE', '2027-12-31', '2026-11-26 12:51:31'),
  (3, 1, 'Fire Safety Provisional NOC', 'Fire Safety', 'uploads/fire_noc_tower_a.pdf', 'Rev 1.0', 'PDF / DWG', '5.2 MB', NULL, 'Er. Ankit Sharma', 'PENDING_RENEWAL', '2026-12-15', '2026-11-26 12:51:31');

CREATE TABLE "equipment" (
  "id" SERIAL PRIMARY KEY,
  "project_id" INTEGER,
  "equipment_name" VARCHAR(100) NOT NULL,
  "model_no" VARCHAR(50),
  "ownership" TEXT DEFAULT 'OWNED',
  "daily_rental_cost" DECIMAL(10,2) DEFAULT '0.00',
  "fuel_litres_per_day" DECIMAL(8,2) DEFAULT '0.00',
  "status" TEXT DEFAULT 'OPERATIONAL',
  "operator_name" VARCHAR(100),
  "last_service_date" DATE
);

INSERT INTO "equipment" ("id", "project_id", "equipment_name", "model_no", "ownership", "daily_rental_cost", "fuel_litres_per_day", "status", "operator_name", "last_service_date") VALUES
  (1, 1, 'JCB 3DX Super Backhoe Loader', 'JCB-3DX-2024', 'OWNED', '3500.00', '45.00', 'OPERATIONAL', 'Ramesh Yadav (License #MP-09-2018)', '2026-11-15'),
  (2, 1, 'Ajax Fiori Concrete Transit Mixer 4000', 'AF-4000-HD', 'RENTED', '6200.00', '60.00', 'OPERATIONAL', 'Santosh Pal (License #MP-09-2015)', '2026-11-22'),
  (3, 1, 'Potain MC 85B Hammerhead Tower Crane', 'MC85B-50M', 'RENTED', '12500.00', '25.00', 'OPERATIONAL', 'Harish Chandra (Tower Operator)', '2026-11-20'),
  (4, 2, 'Tata Hitachi EX 200LC Hydraulic Excavator', 'EX200-LC', 'OWNED', '8500.00', '80.00', 'MAINTENANCE', 'Er. Rajesh Saini', '2026-11-24'),
  (5, 1, 'Ashok Leyland 1618 Tipper Dumper (16 Ton)', 'AL-TIP-1618', 'OWNED', '4200.00', '50.00', 'OPERATIONAL', 'Devendra Yadav', '2026-11-18');

CREATE TABLE "equipment_breakdown_logs" (
  "id" SERIAL PRIMARY KEY,
  "ticket_no" VARCHAR(50) NOT NULL,
  "equipment_id" INTEGER NOT NULL,
  "project_id" INTEGER NOT NULL,
  "breakdown_date" DATE NOT NULL,
  "breakdown_time" VARCHAR(20) DEFAULT '10:30 AM',
  "issue_category" VARCHAR(100) NOT NULL,
  "severity_level" TEXT DEFAULT 'CRITICAL_STOPPAGE',
  "downtime_hours" DECIMAL(8,2) DEFAULT '0.00',
  "repair_status" TEXT DEFAULT 'UNDER_REPAIR',
  "mechanic_incharge" VARCHAR(100) NOT NULL,
  "spares_replaced" TEXT,
  "repair_cost" DECIMAL(12,2) DEFAULT '0.00',
  "resolved_date" DATE,
  "root_cause_remarks" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "equipment_breakdown_logs" ("id", "ticket_no", "equipment_id", "project_id", "breakdown_date", "breakdown_time", "issue_category", "severity_level", "downtime_hours", "repair_status", "mechanic_incharge", "spares_replaced", "repair_cost", "resolved_date", "root_cause_remarks", "created_at") VALUES
  (1, 'BD-2026-001', 4, 2, '2026-11-24', '11:15 AM', 'Hydraulic System Failure', 'CRITICAL_STOPPAGE', '18.50', 'UNDER_REPAIR', 'Er. Rajesh Saini', 'Hydraulic main valve seal kit, pressure hose 3/4 inch', '14500.00', NULL, 'Hydraulic pressure dropped suddenly during deep pile drilling. Spares ordered from OEM distributor.', '2026-11-27 17:56:00'),
  (2, 'BD-2026-002', 2, 1, '2026-11-22', '03:40 PM', 'Engine Overheating / Coolant Leak', 'MAJOR_FAULT', '6.00', 'RESOLVED_OPERATIONAL', 'Vinod Auto Mechanics', 'Radiator hose clamp replaced, coolant topped up (8 litres)', '3200.00', '2026-11-22', 'Water pump belt tightened and radiator flush done. Machine restored to active concreting.', '2026-11-27 17:56:00'),
  (3, 'BD-2026-003', 3, 1, '2026-11-20', '09:00 AM', 'Electrical / Sensor Fault', 'MINOR_ADJUSTMENT', '2.50', 'RESOLVED_OPERATIONAL', 'Site Electrical Team', 'Load moment indicator sensor calibrated', '1200.00', '2026-11-20', 'Wind speed anemometer sensor reset and safety interlock tested. Passed safety inspection.', '2026-11-27 17:56:00');

CREATE TABLE "equipment_diesel_logs" (
  "id" SERIAL PRIMARY KEY,
  "slip_no" VARCHAR(50) NOT NULL,
  "equipment_id" INTEGER NOT NULL,
  "project_id" INTEGER NOT NULL,
  "issue_date" DATE NOT NULL,
  "fuel_quantity_litres" DECIMAL(10,2) NOT NULL,
  "fuel_rate_per_litre" DECIMAL(8,2) DEFAULT '92.50',
  "total_fuel_cost" DECIMAL(12,2) NOT NULL,
  "hour_meter_reading" DECIMAL(10,2) NOT NULL,
  "previous_hour_meter" DECIMAL(10,2) DEFAULT '0.00',
  "hours_operated" DECIMAL(10,2) DEFAULT '0.00',
  "fuel_economy" DECIMAL(8,2) DEFAULT '0.00',
  "dispenser_incharge" VARCHAR(100) DEFAULT 'Er. Manoj Verma',
  "tanker_vendor" VARCHAR(100) DEFAULT 'Indian Oil Bowzer #4',
  "remarks" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "equipment_diesel_logs" ("id", "slip_no", "equipment_id", "project_id", "issue_date", "fuel_quantity_litres", "fuel_rate_per_litre", "total_fuel_cost", "hour_meter_reading", "previous_hour_meter", "hours_operated", "fuel_economy", "dispenser_incharge", "tanker_vendor", "remarks", "created_at") VALUES
  (1, 'DSL-2026-001', 1, 1, '2026-11-25', '45.00', '92.50', '4162.50', '1425.00', '1390.00', '35.00', '1.29', 'Er. Manoj Verma', 'Indian Oil Bowzer #4', 'Tank full dispensed for foundation trenching work.', '2026-11-27 17:56:00'),
  (2, 'DSL-2026-002', 2, 1, '2026-11-26', '60.00', '92.50', '5550.00', '2180.50', '2135.00', '45.50', '1.32', 'Er. Manoj Verma', 'Bharat Petroleum Site Tanker', 'Continuous pouring transit mixer replenishment.', '2026-11-27 17:56:00'),
  (3, 'DSL-2026-003', 4, 2, '2026-11-26', '80.00', '92.50', '7400.00', '890.00', '840.00', '50.00', '1.60', 'Kailash Sharma', 'Indian Oil Bowzer #4', 'Heavy pile boring rig refueling.', '2026-11-27 17:56:00'),
  (4, 'DSL-2026-004', 5, 1, '2026-11-27', '50.00', '92.50', '4625.00', '3450.00', '3405.00', '45.00', '1.11', 'Devendra Yadav', 'Site Fuel Depot #1', 'Dumper morning shift deployment.', '2026-11-27 17:56:00');

CREATE TABLE "expenses" (
  "id" SERIAL PRIMARY KEY,
  "project_id" INTEGER NOT NULL,
  "category" TEXT NOT NULL,
  "amount" DECIMAL(15,2) NOT NULL,
  "payment_mode" TEXT DEFAULT 'BANK_TRANSFER',
  "invoice_no" VARCHAR(100),
  "vendor_payee" VARCHAR(150),
  "expense_date" DATE NOT NULL,
  "description" VARCHAR(255)
);

INSERT INTO "expenses" ("id", "project_id", "category", "amount", "payment_mode", "invoice_no", "vendor_payee", "expense_date", "description") VALUES
  (1, 1, 'CUSTOMER_PAYMENT', '45000000.00', 'BANK_TRANSFER', 'REC-IND-001', 'Skyline Infra Corp (Client Milestone 4)', '2026-11-26', 'Stage 4 slab casting payment received from client'),
  (2, 1, 'MATERIAL', '1250000.00', 'BANK_TRANSFER', 'INV-UT-8941', 'UltraTech Depot Indore', '2026-11-26', '1450 Bags of OPC 53 Cement for floor slab'),
  (3, 1, 'LABOUR', '185000.00', 'UPI', 'VOUCH-LAB-102', 'Devendra Labour Supply', '2026-11-26', 'Weekly wage payout for 48 site workers'),
  (4, 1, 'CONTRACTOR', '2500000.00', 'CHEQUE', 'CONT-PAY-551', 'Apex Builders Pvt Ltd', '2026-11-26', 'Contractor monthly RA Bill No. 8'),
  (5, 2, 'CUSTOMER_PAYMENT', '32000000.00', 'BANK_TRANSFER', 'REC-BHO-002', 'Horizon Realty Group (Client Advance)', '2026-11-26', 'Facade finishing advance received'),
  (6, 2, 'MATERIAL', '850000.00', 'BANK_TRANSFER', 'INV-JIN-221', 'Jindal Steel Bhopal', '2026-11-26', '18 Tons TMT Steel Bars'),
  (7, 3, 'EQUIPMENT', '420000.00', 'BANK_TRANSFER', 'INV-SCH-4412', 'Schwing Stetter Transit Rental', '2026-11-26', 'Transit concrete mixer and crane monthly rental'),
  (8, 4, 'CUSTOMER_PAYMENT', '52000000.00', 'BANK_TRANSFER', 'REC-DEW-004', 'Dewas Mega Logistics (Final Handover)', '2026-11-26', 'Pre-handover final installment 90% completed'),
  (9, 1, 'MATERIAL', '1250.00', 'UPI', 'VOUCH-TEST-001', 'Indore Hardware Store', '2026-11-27', 'Cutting blades and masonry nails'),
  (10, 2, 'CONTRACTOR', '150000.00', 'BANK_TRANSFER', 'APP-101', 'Mahakal Piping Solutions', '2026-11-27', '[Approved APP-101] Plumbing Subcontractor Mobilization Advance'),
  (11, 1, 'MISC', '650.00', 'BANK_TRANSFER', NULL, NULL, '2026-11-27', 'Petty Cash [PETTY-2026-008]: Urgent Courier & Photostat - Sai Xerox Center Super Corridor (Laminated structure layout drawings for site engineer handover.)');

CREATE TABLE "labour_attendance" (
  "id" SERIAL PRIMARY KEY,
  "project_id" INTEGER,
  "worker_name" VARCHAR(100) NOT NULL,
  "category" TEXT DEFAULT 'GENERAL_LABOUR',
  "contractor_agency" VARCHAR(100),
  "daily_wage" DECIMAL(10,2) NOT NULL DEFAULT '500.00',
  "attendance_status" TEXT DEFAULT 'PRESENT',
  "work_date" DATE NOT NULL,
  "payment_status" TEXT DEFAULT 'PENDING',
  "phone" VARCHAR(20),
  "aadhaar_no" VARCHAR(20),
  "address" VARCHAR(255),
  "weekly_attendance" json
);

INSERT INTO "labour_attendance" ("id", "project_id", "worker_name", "category", "contractor_agency", "daily_wage", "attendance_status", "work_date", "payment_status", "phone", "aadhaar_no", "address", "weekly_attendance") VALUES
  (1, 1, 'Rameshwar Patel', 'MASON', 'Devendra Labour Supply', '850.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (2, 1, 'Santosh Kumar', 'BAR_BENDER', 'Devendra Labour Supply', '800.00', 'HALF_DAY', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (3, 1, 'Dilip Yadav', 'CARPENTER', 'Verma Shuttering Works', '780.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (4, 2, 'Mukesh Bheel', 'GENERAL_LABOUR', 'Bhopal Manpower Agency', '550.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (5, 2, 'Imran Khan', 'ELECTRICIAN', 'Bright Electric Works', '900.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (6, 3, 'Gopal Verma', 'BAR_BENDER', 'Ujjain Civil Contractors', '820.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (7, 4, 'Surendra Singh', 'MASON', 'Dewas Labour Force', '850.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (8, 5, 'Kailash Chouhan', 'MASON', 'Om Construction & Shuttering Gang', '850.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (9, 5, 'Mahesh Solanki', 'CARPENTER', 'Om Construction & Shuttering Gang', '800.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (10, 5, 'Dinesh Bairagi', 'GENERAL_LABOUR', 'Om Construction & Shuttering Gang', '600.00', 'HALF_DAY', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (11, 6, 'Vikram Rajput', 'BAR_BENDER', 'Verma Shuttering Works', '880.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (12, 6, 'Raju Dhakad', 'GENERAL_LABOUR', 'Verma Shuttering Works', '600.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (13, 7, 'Suresh Malviya', 'ELECTRICIAN', 'Bhopal Manpower Agency', '920.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (14, 7, 'Arjun Baghel', 'PLUMBER', 'Bhopal Manpower Agency', '850.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (15, 8, 'Prakash Mandloi', 'MASON', 'Malwa Infrastructure Ltd', '860.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]'),
  (16, 8, 'Sunil Sen', 'CARPENTER', 'Malwa Infrastructure Ltd', '800.00', 'PRESENT', '2026-11-26', 'PENDING', NULL, NULL, NULL, '[object Object]');

CREATE TABLE "labour_gangs" (
  "id" SERIAL PRIMARY KEY,
  "gang_code" VARCHAR(50) NOT NULL,
  "gang_name" VARCHAR(120) NOT NULL,
  "contractor_agency" VARCHAR(150) NOT NULL,
  "lead_mukadam_name" VARCHAR(100) NOT NULL,
  "lead_mukadam_phone" VARCHAR(30),
  "project_id" INTEGER NOT NULL,
  "trade_specialization" VARCHAR(100) DEFAULT 'Civil & RCC',
  "total_workers_strength" INTEGER NOT NULL DEFAULT '10',
  "masons_count" INTEGER DEFAULT '2',
  "helpers_count" INTEGER DEFAULT '6',
  "bar_benders_count" INTEGER DEFAULT '1',
  "carpenters_count" INTEGER DEFAULT '1',
  "default_wage_rate" DECIMAL(10,2) DEFAULT '650.00',
  "status" TEXT DEFAULT 'ACTIVE_ON_SITE',
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "labour_gangs" ("id", "gang_code", "gang_name", "contractor_agency", "lead_mukadam_name", "lead_mukadam_phone", "project_id", "trade_specialization", "total_workers_strength", "masons_count", "helpers_count", "bar_benders_count", "carpenters_count", "default_wage_rate", "status", "created_at") VALUES
  (1, 'GANG-SKYLN-01', 'Om Shuttering & Scaffolding Gang', 'Om Construction & Shuttering', 'Mukadam Babulal', '+91 98260 11223', 1, 'Shuttering & Formwork', 18, 2, 10, 2, 4, '750.00', 'ACTIVE_ON_SITE', '2026-11-27 17:08:03'),
  (2, 'GANG-SKYLN-02', 'Devendra RCC Concreting Gang', 'Devendra Labour Supply', 'Mukadam Devendra Yadav', '+91 98260 44556', 1, 'Civil Structure & Concrete', 25, 6, 15, 2, 2, '680.00', 'ACTIVE_ON_SITE', '2026-11-27 17:08:03'),
  (3, 'GANG-HRZN-01', 'Arera Brickwork & Block Gang', 'Apex Builders Subcontract', 'Mukadam Munna Khan', '+91 98260 77889', 2, 'Brick Masonry & AAC Blocks', 14, 5, 8, 0, 1, '720.00', 'ACTIVE_ON_SITE', '2026-11-27 17:08:03'),
  (4, 'GANG-METRO-01', 'Metro Piling & Heavy Steel Gang', 'L&T Heavy Workforce', 'Mukadam Jagat Singh', '+91 98260 99001', 3, 'Steel Rebar Tying & Piling', 22, 1, 8, 11, 2, '820.00', 'ACTIVE_ON_SITE', '2026-11-27 17:08:03');

CREATE TABLE "materials" (
  "id" SERIAL PRIMARY KEY,
  "project_id" INTEGER,
  "material_name" VARCHAR(100) NOT NULL,
  "category" VARCHAR(50),
  "unit" VARCHAR(20),
  "current_stock" DECIMAL(10,2) DEFAULT '0.00',
  "min_threshold" DECIMAL(10,2) DEFAULT '10.00',
  "unit_price" DECIMAL(10,2) DEFAULT '0.00',
  "supplier_name" VARCHAR(100),
  "last_restocked" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "materials" ("id", "project_id", "material_name", "category", "unit", "current_stock", "min_threshold", "unit_price", "supplier_name", "last_restocked") VALUES
  (1, 1, 'UltraTech 53G Cement', 'Cement', 'Bags', '1440.00', '500.00', '390.00', 'UltraTech Depot Indore', '2026-11-26 14:18:48'),
  (2, 1, 'Tata Tiscon Fe550D Sariya (16mm)', 'Steel', 'Tons', '38.50', '15.00', '64500.00', 'Tata Tiscon Distributors', '2026-11-26 12:41:02'),
  (3, 1, 'Red Clay Bricks (Class 1)', 'Bricks', 'Pieces', '8500.00', '10000.00', '9.50', 'Malwa Brick Kiln (Low Stock Alert)', '2026-11-26 12:41:02'),
  (4, 2, 'Ambuja PPC Cement', 'Cement', 'Bags', '280.00', '400.00', '375.00', 'Bhopal Cement Agency (Low Stock Alert)', '2026-11-26 12:41:02'),
  (5, 2, 'Jindal Panther TMT Sariya (12mm)', 'Steel', 'Tons', '18.00', '10.00', '62000.00', 'Jindal Steel Bhopal', '2026-11-26 12:41:02'),
  (6, 3, 'AAC Lightweight Blocks', 'Bricks', 'Pieces', '4500.00', '1500.00', '72.00', 'Siporex Ujjain', '2026-11-26 12:41:02'),
  (7, 4, 'River Sand (Coarse)', 'Aggregates', 'Brass', '120.00', '30.00', '5200.00', 'Narmada Sand Supplies', '2026-11-26 12:41:02'),
  (8, 1, 'Kavach Water Proofing Compound', 'Chemicals', 'Liters', '35.00', '50.00', '450.00', 'Dr Fixit Depot Indore', '2026-11-26 14:26:12');

CREATE TABLE "project_tasks" (
  "id" SERIAL PRIMARY KEY,
  "project_id" INTEGER NOT NULL,
  "task_name" VARCHAR(150) NOT NULL,
  "phase" VARCHAR(100) DEFAULT 'Superstructure',
  "start_date" DATE NOT NULL,
  "end_date" DATE NOT NULL,
  "progress_percent" INTEGER DEFAULT '0',
  "weightage" INTEGER DEFAULT '15',
  "assigned_to" VARCHAR(100),
  "priority" TEXT DEFAULT 'MEDIUM',
  "status" TEXT DEFAULT 'TODO',
  "billing_trigger" VARCHAR(150),
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "project_tasks" ("id", "project_id", "task_name", "phase", "start_date", "end_date", "progress_percent", "weightage", "assigned_to", "priority", "status", "billing_trigger", "created_at") VALUES
  (1, 1, 'Substructure & Foundation Footing', 'Foundation', '2025-01-15', '2025-04-30', 100, 20, 'Apex Civil Team', 'HIGH', 'COMPLETED', 'Demand Note #01 (Excavation Sign-off)', '2026-11-26 12:51:31'),
  (2, 1, 'Tower Superstructure RCC (Floors 1-6)', 'Superstructure', '2025-05-01', '2026-03-31', 85, 30, 'Apex Structural Dept', 'CRITICAL', 'IN_PROGRESS', 'Demand Note #02 (RCC Frame Slab)', '2026-11-26 12:51:31'),
  (3, 1, 'Facade Glazing & Curtain Wall Installation', 'Finishing', '2026-04-01', '2026-09-30', 10, 15, 'Glass Tech Contractors', 'MEDIUM', 'TODO', 'Demand Note #03 (Facade & Plaster)', '2026-11-26 12:51:31'),
  (4, 2, 'Foundation & Basement Retaining Walls', 'Superstructure', '2025-06-20', '2025-10-15', 100, 15, 'Shree Ram Foundation Wing', 'HIGH', 'COMPLETED', NULL, '2026-11-26 12:51:31'),
  (5, 2, 'Brick Masonry & Internal Plastering', 'Superstructure', '2025-10-20', '2026-05-15', 60, 15, 'Shree Ram Finishing Wing', 'MEDIUM', 'IN_PROGRESS', NULL, '2026-11-26 12:51:31'),
  (6, 1, 'Piling & Raft Reinforcement Inspection', 'Foundation & Substructure', '2026-11-27', '2026-11-27', 45, 12, 'Er. Rajesh Verma', 'HIGH', 'IN_PROGRESS', '1', '2026-11-27 14:52:38');

CREATE TABLE "projects" (
  "id" SERIAL PRIMARY KEY,
  "project_name" VARCHAR(150) NOT NULL,
  "project_code" VARCHAR(50) NOT NULL,
  "site_location" VARCHAR(200),
  "client_name" VARCHAR(100),
  "contractor_name" VARCHAR(100),
  "budget" DECIMAL(15,2) NOT NULL DEFAULT '0.00',
  "spent" DECIMAL(15,2) DEFAULT '0.00',
  "start_date" DATE,
  "completion_date" DATE,
  "status" TEXT DEFAULT 'IN_PROGRESS',
  "progress_percent" INTEGER DEFAULT '0',
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "projects" ("id", "project_name", "project_code", "site_location", "client_name", "contractor_name", "budget", "spent", "start_date", "completion_date", "status", "progress_percent", "created_at") VALUES
  (1, 'Skyline Commercial Hub (Project A)', 'PRJ-IND-01', 'Super Corridor, Indore', 'Skyline Infra Corp', 'Apex Builders Pvt Ltd', '125000000.00', '98001250.00', '2025-01-10', '2026-12-30', 'IN_PROGRESS', 85, '2026-11-26 12:41:02'),
  (2, 'Grand Horizon Enclave (Project B)', 'PRJ-BHO-02', 'Arera Hills, Bhopal', 'Horizon Realty Group', 'Shree Ram Construction', '85000000.00', '48150000.00', '2025-06-15', '2027-04-15', 'IN_PROGRESS', 60, '2026-11-26 12:41:02'),
  (3, 'Mahakal Metro Package (Project C)', 'PRJ-UJJ-03', 'Nanakheda Ring Road, Ujjain', 'MP Metro Rail Corp', 'L&T Heavy Civil', '240000000.00', '92000000.00', '2025-08-01', '2028-06-30', 'ON_HOLD', 35, '2026-11-26 12:41:02'),
  (4, 'Chamunda Industrial Park (Project D)', 'PRJ-DEW-04', 'Industrial Area, Dewas', 'Dewas Mega Logistics', 'Malwa Infrastructure Ltd', '65000000.00', '56000000.00', '2024-11-01', '2026-11-30', 'IN_PROGRESS', 90, '2026-11-26 12:41:02'),
  (5, 'Palm Residency (Phase 1)', 'PRJ-PALM-05', 'Bicholi Mardana, Indore', 'Palm Greens Real Estate', 'Om Construction & Shuttering Gang', '182000000.00', '0.00', NULL, NULL, 'IN_PROGRESS', 45, '2026-11-26 16:14:09'),
  (6, 'Skyline Tower (Tower B)', 'PRJ-TWR-06', 'Vijay Nagar, Indore', 'Skyline Infra Corp', 'Verma Shuttering Works', '215000000.00', '0.00', NULL, NULL, 'IN_PROGRESS', 45, '2026-11-26 16:14:09'),
  (7, 'Green Avenue Luxury Villas', 'PRJ-GRN-07', 'Rau-Pithampur Road, Indore', 'Avenue Housing Group', 'Bhopal Manpower Agency', '133000000.00', '0.00', NULL, NULL, 'IN_PROGRESS', 45, '2026-11-26 16:14:09'),
  (8, 'Marina Villas Waterfront', 'PRJ-MAR-08', 'Kolar Dam Road, Bhopal', 'Marina Habitat Developers', 'Malwa Infrastructure Ltd', '154000000.00', '0.00', NULL, NULL, 'IN_PROGRESS', 45, '2026-11-26 16:14:09');

CREATE TABLE "purchase_orders" (
  "id" SERIAL PRIMARY KEY,
  "po_number" VARCHAR(50) NOT NULL,
  "project_id" INTEGER,
  "vendor_id" INTEGER,
  "items_summary" TEXT NOT NULL,
  "total_amount" DECIMAL(15,2) NOT NULL DEFAULT '0.00',
  "status" TEXT DEFAULT 'PENDING_APPROVAL',
  "approval_by" VARCHAR(100) DEFAULT 'Mohit Patidar (Owner)',
  "delivery_date" DATE,
  "notes" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "purchase_orders" ("id", "po_number", "project_id", "vendor_id", "items_summary", "total_amount", "status", "approval_by", "delivery_date", "notes", "created_at") VALUES
  (1, 'PO-2026-081', 1, 1, 'UltraTech 53G Cement (1,200 Bags)', '468000.00', 'APPROVED', 'Mohit Patidar (Owner)', '2026-11-20', 'Urgent pour requirement for 5th floor slab', '2026-11-26 12:51:31'),
  (2, 'PO-2026-080', 1, 2, 'Fe550D TMT 16mm Rebars (25 Tons)', '1612500.00', 'DISPATCHED', 'Mohit Patidar (Owner)', '2026-11-22', 'Test certificates required on delivery', '2026-11-26 12:51:31'),
  (3, 'PO-2026-079', 2, 3, 'River Coarse Sand (80 Brass)', '416000.00', 'PENDING_APPROVAL', 'Awaiting Owner Sign', '2026-11-27', 'Delivery at Arera Hills Bhopal site', '2026-11-26 12:51:31'),
  (4, 'PO-2026-078', 3, 5, 'FR PVC Conduits & High Tension Cables', '185000.00', 'APPROVED', 'Mohit Patidar (Owner)', '2026-11-18', 'Approved as per electrical spec sheet', '2026-11-26 12:51:31');

CREATE TABLE "retention_deposits" (
  "id" SERIAL PRIMARY KEY,
  "deposit_code" VARCHAR(50) NOT NULL,
  "deposit_type" TEXT NOT NULL,
  "project_id" INTEGER NOT NULL,
  "party_name" VARCHAR(150) NOT NULL,
  "party_role" TEXT DEFAULT 'CLIENT_DEVELOPER',
  "reference_invoice_id" INTEGER,
  "contract_reference" VARCHAR(100),
  "deduction_date" DATE NOT NULL,
  "retention_rate_pct" DECIMAL(5,2) DEFAULT '5.00',
  "amount_held" DECIMAL(15,2) NOT NULL DEFAULT '0.00',
  "dlp_months" INTEGER DEFAULT '12',
  "release_due_date" DATE NOT NULL,
  "released_amount" DECIMAL(15,2) DEFAULT '0.00',
  "status" TEXT DEFAULT 'HELD_IN_ESCROW',
  "bank_name" VARCHAR(120),
  "bg_instrument_no" VARCHAR(100),
  "remarks" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "retention_deposits" ("id", "deposit_code", "deposit_type", "project_id", "party_name", "party_role", "reference_invoice_id", "contract_reference", "deduction_date", "retention_rate_pct", "amount_held", "dlp_months", "release_due_date", "released_amount", "status", "bank_name", "bg_instrument_no", "remarks", "created_at") VALUES
  (1, 'RET-2026-SKYLN-01', 'CLIENT_RETENTION', 1, 'Skyline Infra Corp', 'CLIENT_DEVELOPER', NULL, 'TWR-A/CIVIL/2025/C-01', '2026-02-02', '5.00', '1250000.00', 12, '2027-02-02', '0.00', 'HELD_IN_ESCROW', 'State Bank of India', 'FD-SBI-99120', '5% Defect Liability Period retention deducted by developer against RA-04 invoice.', '2026-11-27 16:50:19'),
  (2, 'RET-2026-SKYLN-02', 'CLIENT_RETENTION', 1, 'Skyline Infra Corp', 'CLIENT_DEVELOPER', NULL, 'TWR-A/CIVIL/2025/C-01', '2026-03-03', '5.00', '925000.00', 12, '2027-03-03', '0.00', 'HELD_IN_ESCROW', 'State Bank of India', 'FD-SBI-99124', '5% DLP retention held against RA-05 RCC structural milestone certificate.', '2026-11-27 16:50:19'),
  (3, 'SEC-2026-OM-01', 'CONTRACTOR_RETENTION', 1, 'Om Construction & Shuttering Gang', 'SUBCONTRACTOR', NULL, 'SC-OM-SHUTTERING-2025', '2026-01-15', '5.00', '480000.00', 6, '2026-07-15', '240000.00', 'PARTIALLY_RELEASED', 'HDFC Bank', 'CHQ-HDFC-8819', '5% retention on subcontractor shuttering bills, 50% released post de-shuttering inspection.', '2026-11-27 16:50:19'),
  (4, 'EMD-2026-MPM-01', 'EMD_SECURITY_DEPOSIT', 3, 'MP Metro Rail Corp', 'GOVT_AUTHORITY', NULL, 'METRO-PKG-UJJ-2025', '2025-08-10', '2.00', '4800000.00', 24, '2027-08-10', '0.00', 'HELD_IN_ESCROW', 'Punjab National Bank', 'BG-PNB-2025-771', 'Earnest Money Deposit (EMD) converted to Performance Bank Guarantee under tender conditions.', '2026-11-27 16:50:19'),
  (5, 'RET-2025-HRZN-01', 'CLIENT_RETENTION', 2, 'Horizon Realty Group', 'CLIENT_DEVELOPER', NULL, 'HRZN-ARERA-2025/08', '2025-10-15', '5.00', '700000.00', 12, '2026-10-15', '700000.00', 'FULLY_RELEASED', 'ICICI Bank', 'RTGS-ICICI-4412', 'Substructure foundation DLP completed with 0 snags. 100% retention funds released.', '2026-11-27 16:50:19');

CREATE TABLE "safety_inspections" (
  "id" SERIAL PRIMARY KEY,
  "project_id" INTEGER NOT NULL,
  "audit_type" VARCHAR(50) NOT NULL DEFAULT 'SAFETY',
  "inspection_date" DATE NOT NULL,
  "inspector_name" VARCHAR(100) NOT NULL,
  "category" VARCHAR(100) NOT NULL DEFAULT 'PPE_COMPLIANCE',
  "score" INTEGER NOT NULL DEFAULT '95',
  "status" VARCHAR(50) NOT NULL DEFAULT 'PASSED',
  "severity_priority" VARCHAR(50) NOT NULL DEFAULT 'MEDIUM',
  "findings" TEXT,
  "location_area" VARCHAR(200),
  "assigned_contractor" VARCHAR(150),
  "corrective_action" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "safety_inspections" ("id", "project_id", "audit_type", "inspection_date", "inspector_name", "category", "score", "status", "severity_priority", "findings", "location_area", "assigned_contractor", "corrective_action", "created_at") VALUES
  (1, 1, 'SAFETY', '2026-11-26', 'Er. Rajiv Saxena', 'PPE_COMPLIANCE', 95, 'PASSED', 'MEDIUM', 'All 48 workers equipped with ISI helmets and safety boots on floor 5.', NULL, NULL, 'None needed.', '2026-11-26 12:51:31'),
  (2, 1, 'SAFETY', '2026-11-26', 'Er. Rajiv Saxena', 'SCAFFOLDING', 95, 'MINOR_SNAG', 'MEDIUM', 'Edge protection toe boards missing on eastern external scaffold.', NULL, NULL, 'Issued contractor notice to install within 4 hours.', '2026-11-26 12:51:31'),
  (3, 2, 'SAFETY', '2026-11-26', 'Er. Sunil Chouhan', 'ELECTRICAL_SAFETY', 95, 'PASSED', 'MEDIUM', 'Earth leakage circuit breakers (ELCB) tested and operational at main DB box.', NULL, NULL, 'Regular weekly check logged.', '2026-11-26 12:51:31'),
  (4, 1, 'QUALITY', '2026-11-25', 'Er. Rajesh Verma', 'Masonry / Tiling', 85, 'OPEN', 'MEDIUM', 'Tile grouting void and hairline crack in shower area', 'Tower A, Flat 302, Master Bath', 'Rameshwar Tiling Agency', 'Re-grout with waterproof epoxy filler and inspect tile bonding', '2026-11-27 14:55:02'),
  (5, 1, 'QUALITY', '2026-11-26', 'Er. Amit Joshi', 'Finishing / Paint', 92, 'RESOLVED', 'LOW', 'Electrical switch plate misalignment & paint spray marks', 'Corridor 4th Floor', 'Apex Painters', 'Clean switch plates and realign mounting screws', '2026-11-27 14:55:02'),
  (6, 2, 'QUALITY', '2026-11-26', 'Er. Sunil Chouhan', 'Stone Work', 78, 'IN_PROGRESS', 'HIGH', 'Granite skirting chipping at main entrance threshold', 'Tower B Main Lobby', 'Royal Granite Works', 'Replace 2 chipped granite tiles before floor buffing', '2026-11-27 14:55:02'),
  (7, 2, 'QUALITY', '2026-11-27', 'Er. Rajiv Saxena', 'Concrete Finishing', 65, 'IN_PROGRESS', 'CRITICAL', 'Honeycombing void on lower soffit of pier cap', 'Pier Cap 48 Anchor Pocket', 'Apex Civil Group', 'Apply high-strength non-shrink micro-concrete grouting with cube testing', '2026-11-27 14:55:02');

CREATE TABLE "site_staff" (
  "id" SERIAL PRIMARY KEY,
  "name" VARCHAR(120) NOT NULL,
  "role" TEXT NOT NULL,
  "project_id" INTEGER,
  "phone" VARCHAR(20) NOT NULL,
  "email" VARCHAR(100),
  "monthly_salary" DECIMAL(12,2) NOT NULL DEFAULT '0.00',
  "bank_account_no" VARCHAR(50),
  "ifsc_code" VARCHAR(20),
  "pan_no" VARCHAR(20),
  "joining_date" DATE,
  "status" TEXT DEFAULT 'ACTIVE',
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "site_staff" ("id", "name", "role", "project_id", "phone", "email", "monthly_salary", "bank_account_no", "ifsc_code", "pan_no", "joining_date", "status", "created_at") VALUES
  (1, 'Er. Ankit Sharma', 'SITE_MANAGER', 1, '+91 98260 11990', 'ankit.sharma@sitepilot.com', '65000.00', '501004128912', 'HDFC0001234', 'ABCPS1234A', '2024-01-15', 'ACTIVE', '2026-11-26 12:59:33'),
  (2, 'Er. Neeraj Verma', 'SITE_MANAGER', 2, '+91 98260 22881', 'neeraj.verma@sitepilot.com', '60000.00', '912020011456', 'SBIN0000300', 'BCDEV5678B', '2024-03-01', 'ACTIVE', '2026-11-26 12:59:33'),
  (3, 'Rajesh Chouhan', 'PROJECT_MANAGER', 1, '+91 98260 33772', 'rajesh.chouhan@sitepilot.com', '95000.00', '081202001923', 'ICIC0000101', 'CHOUH8811K', '2023-06-10', 'ACTIVE', '2026-11-26 12:59:33'),
  (4, 'Sunil Patidar', 'ACCOUNTANT', 1, '+91 98260 44663', 'sunil.acc@sitepilot.com', '45000.00', '332101009112', 'BARB0INDORE', 'PATID3344P', '2024-05-20', 'ACTIVE', '2026-11-26 12:59:33'),
  (5, 'Er. Sunil Chouhan', 'SITE_ENGINEER', 4, '+91 98260 55554', 'sunil.eng@sitepilot.com', '40000.00', '441029381209', 'KKBK0000721', 'SUNIL9900L', '2024-08-01', 'ACTIVE', '2026-11-26 12:59:33'),
  (6, 'Er. Gopal Sharma', 'SUPERVISOR', 3, '+91 98260 66445', 'gopal.sup@sitepilot.com', '32000.00', '110200391283', 'PUNB0123400', 'GOPAL7722M', '2024-09-15', 'ACTIVE', '2026-11-26 12:59:33');

CREATE TABLE "staff_attendance" (
  "id" SERIAL PRIMARY KEY,
  "staff_id" INTEGER NOT NULL,
  "project_id" INTEGER,
  "attendance_date" DATE NOT NULL,
  "status" VARCHAR(32) DEFAULT 'PRESENT',
  "check_in_time" time,
  "check_out_time" time,
  "marked_by" VARCHAR(100) DEFAULT 'Super Admin (Mohit Patidar)',
  "remarks" VARCHAR(255),
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "staff_attendance" ("id", "staff_id", "project_id", "attendance_date", "status", "check_in_time", "check_out_time", "marked_by", "remarks", "created_at") VALUES
  (11, 1, 1, '2026-11-14', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin', 'Site Deepawali Holiday', '2026-11-26 18:29:45'),
  (12, 2, 2, '2026-11-14', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin', 'Site Deepawali Holiday', '2026-11-26 18:29:45'),
  (13, 3, 1, '2026-11-14', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin', 'Site Deepawali Holiday', '2026-11-26 18:29:45'),
  (14, 4, 1, '2026-11-14', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin', 'Site Deepawali Holiday', '2026-11-26 18:29:45'),
  (15, 5, 4, '2026-11-14', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin', 'Site Deepawali Holiday', '2026-11-26 18:29:45'),
  (16, 6, 3, '2026-11-14', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin', 'Site Deepawali Holiday', '2026-11-26 18:29:46'),
  (23, 1, 1, '2026-11-29', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin (Mohit Patidar)', 'Holiday', '2026-11-26 19:12:17'),
  (24, 2, 2, '2026-11-29', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin (Mohit Patidar)', 'Holiday', '2026-11-26 19:12:17'),
  (25, 3, 1, '2026-11-29', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin (Mohit Patidar)', 'Holiday', '2026-11-26 19:12:17'),
  (26, 4, 1, '2026-11-29', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin (Mohit Patidar)', 'Holiday', '2026-11-26 19:12:17'),
  (27, 5, 4, '2026-11-29', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin (Mohit Patidar)', 'Holiday', '2026-11-26 19:12:17'),
  (28, 6, 3, '2026-11-29', 'HOLIDAY', '00:00:00', '00:00:00', 'Super Admin (Mohit Patidar)', 'Holiday', '2026-11-26 19:12:17');

CREATE TABLE "staff_payroll" (
  "id" SERIAL PRIMARY KEY,
  "staff_id" INTEGER NOT NULL,
  "salary_month" VARCHAR(20) NOT NULL,
  "base_salary" DECIMAL(12,2) NOT NULL,
  "site_allowance" DECIMAL(10,2) DEFAULT '0.00',
  "overtime_bonus" DECIMAL(10,2) DEFAULT '0.00',
  "deductions" DECIMAL(10,2) DEFAULT '0.00',
  "net_payable" DECIMAL(12,2),
  "payment_status" TEXT DEFAULT 'PENDING',
  "payment_mode" TEXT DEFAULT 'BANK_TRANSFER',
  "transaction_ref" VARCHAR(100),
  "disbursed_date" DATE,
  "notes" VARCHAR(255),
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "staff_payroll" ("id", "staff_id", "salary_month", "base_salary", "site_allowance", "overtime_bonus", "deductions", "net_payable", "payment_status", "payment_mode", "transaction_ref", "disbursed_date", "notes", "created_at") VALUES
  (1, 1, 'Nov 2026', '65000.00', '5000.00', '2000.00', '1500.00', '70500.00', 'PAID', 'BANK_TRANSFER', 'HDFC-NEFT-99120', '2026-11-25', 'Monthly salary processed with site visit allowance', '2026-11-26 12:59:33'),
  (2, 2, 'Nov 2026', '60000.00', '4000.00', '0.00', '1200.00', '62800.00', 'PAID', 'BANK_TRANSFER', 'SBI-RTGS-88310', '2026-11-25', 'Monthly salary processed', '2026-11-26 12:59:33'),
  (3, 3, 'Nov 2026', '95000.00', '8000.00', '0.00', '2500.00', '100500.00', 'PAID', 'BANK_TRANSFER', 'ICICI-NEFT-77219', '2026-11-25', 'Senior management remuneration', '2026-11-26 12:59:33'),
  (4, 4, 'Nov 2026', '45000.00', '2000.00', '1500.00', '1000.00', '47500.00', 'PENDING', 'BANK_TRANSFER', NULL, NULL, 'Awaiting approval by Owner', '2026-11-26 12:59:33'),
  (5, 5, 'Nov 2026', '40000.00', '3000.00', '0.00', '800.00', '42200.00', 'PENDING', 'BANK_TRANSFER', NULL, NULL, 'Dewas site engineer salary verification pending', '2026-11-26 12:59:33');

CREATE TABLE "subcontractor_measurements" (
  "id" SERIAL PRIMARY KEY,
  "mb_number" VARCHAR(50) NOT NULL,
  "ra_slip_number" VARCHAR(50),
  "project_id" INTEGER NOT NULL,
  "subcontractor_name" VARCHAR(150) NOT NULL,
  "trade_work_type" VARCHAR(100) NOT NULL,
  "location_zone" VARCHAR(150) NOT NULL,
  "measurement_date" DATE NOT NULL,
  "number_of_items" DECIMAL(10,2) DEFAULT '1.00',
  "length_val" DECIMAL(10,2) DEFAULT '0.00',
  "breadth_val" DECIMAL(10,2) DEFAULT '0.00',
  "depth_height_val" DECIMAL(10,2) DEFAULT '0.00',
  "measured_quantity" DECIMAL(12,3) NOT NULL,
  "unit_of_measure" VARCHAR(30) DEFAULT 'sq.m',
  "unit_rate" DECIMAL(12,2) NOT NULL,
  "gross_amount" DECIMAL(14,2) NOT NULL,
  "retention_pct" DECIMAL(5,2) DEFAULT '5.00',
  "tds_pct" DECIMAL(5,2) DEFAULT '2.00',
  "net_payable_amount" DECIMAL(14,2) NOT NULL,
  "paid_amount" DECIMAL(14,2) DEFAULT '0.00',
  "certified_by_engineer" VARCHAR(100) DEFAULT 'Er. Rajesh Verma',
  "verified_by_pm" VARCHAR(100) DEFAULT 'Er. Mohit Patidar',
  "billing_status" VARCHAR(30) DEFAULT 'CERTIFIED',
  "payment_date" DATE,
  "remarks" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "subcontractor_measurements" ("id", "mb_number", "ra_slip_number", "project_id", "subcontractor_name", "trade_work_type", "location_zone", "measurement_date", "number_of_items", "length_val", "breadth_val", "depth_height_val", "measured_quantity", "unit_of_measure", "unit_rate", "gross_amount", "retention_pct", "tds_pct", "net_payable_amount", "paid_amount", "certified_by_engineer", "verified_by_pm", "billing_status", "payment_date", "remarks", "created_at") VALUES
  (1, 'MB-2026-001', 'RA-SLIP-01', 1, 'Om Shuttering Works', 'Formwork & Shuttering', 'Tower A - 5th Floor Slab & Beams', '2026-11-20', '1.00', '30.00', '15.00', '1.00', '450.000', 'sq.m', '280.00', '126000.00', '5.00', '2.00', '117180.00', '117180.00', 'Er. Rajesh Verma', 'Er. Mohit Patidar', 'SETTLED', '2026-11-22', 'Ply shuttering passed line and level inspection. Fully paid.', '2026-11-27 17:25:32'),
  (2, 'MB-2026-002', 'RA-SLIP-02', 1, 'Apex Tiling & Flooring', 'Vitrified Tile Flooring 800x800', 'Tower B - 3rd Floor Flats 301-304', '2026-11-24', '4.00', '10.00', '8.00', '1.00', '320.000', 'sq.m', '420.00', '134400.00', '5.00', '2.00', '124992.00', '0.00', 'Er. Rajesh Verma', 'Er. Mohit Patidar', 'PASSED_FOR_PAYMENT', NULL, 'Spacer joint 3mm verified. Deduction of 5% retention held in escrow.', '2026-11-27 17:25:32'),
  (3, 'MB-2026-003', 'RA-SLIP-03', 2, 'Sharma Plastering Agency', 'Internal Gypsum Plaster 12mm', 'Tower C - 2nd Floor Corridors & Lobbies', '2026-11-26', '1.00', '85.00', '8.00', '1.00', '680.000', 'sq.m', '185.00', '125800.00', '5.00', '2.00', '116994.00', '0.00', 'Er. Vikram Sharma', 'Er. Rajesh Verma', 'CERTIFIED', NULL, 'Right angle and plumb checked. Ready for bill clearance.', '2026-11-27 17:25:32'),
  (4, 'MB-2026-004', 'RA-SLIP-04', 1, 'Babulal Steel Tying Gang', 'Bar Bending & Rebar Fabrication', 'Tower A - 6th Floor Columns & Shear Wall', '2026-11-27', '1.00', '1.00', '1.00', '1.00', '12.500', 'MT', '6500.00', '81250.00', '5.00', '2.00', '75562.50', '0.00', 'Er. Rajesh Verma', 'Er. Mohit Patidar', 'CERTIFIED', NULL, 'Cover blocks 50mm and chair spacing checked. Verified by field engineer.', '2026-11-27 17:25:32');

CREATE TABLE "vendors" (
  "id" SERIAL PRIMARY KEY,
  "vendor_name" VARCHAR(150) NOT NULL,
  "category" VARCHAR(100) DEFAULT 'General Supplies',
  "contact_person" VARCHAR(100),
  "phone" VARCHAR(20),
  "gst_number" VARCHAR(30),
  "city" VARCHAR(100) DEFAULT 'Indore',
  "rating" DECIMAL(2,1) DEFAULT '4.5',
  "pending_dues" DECIMAL(15,2) DEFAULT '0.00',
  "created_at" TIMESTAMP DEFAULT NOW()
);

INSERT INTO "vendors" ("id", "vendor_name", "category", "contact_person", "phone", "gst_number", "city", "rating", "pending_dues", "created_at") VALUES
  (1, 'UltraTech Cements Ltd', 'Cement Supply', 'Rajeev Agrawal', '+91 98260 11223', '23AABCU1234F1Z1', 'Indore', '4.8', '450000.00', '2026-11-26 12:51:31'),
  (2, 'Tata Tiscon Distributors', 'Steel / Rebars', 'Sunil Mittal', '+91 98261 44556', '23AABCT9988G2Z3', 'Indore', '4.9', '1250000.00', '2026-11-26 12:51:31'),
  (3, 'Narmada Aggregate Supplies', 'Sand & Crushed Aggregates', 'Dharmendra Yadav', '+91 94250 88990', '23AABCN5544H3Z5', 'Dewas', '4.5', '85000.00', '2026-11-26 12:51:31'),
  (4, 'Siporex AAC India', 'Bricks & Blocks', 'Kailash Chouhan', '+91 98263 77112', '23AABCS3322K4Z7', 'Bhopal', '4.7', '180000.00', '2026-11-26 12:51:31'),
  (5, 'Polycab Electricals Depot', 'Cables & Electrics', 'Ravi Kant', '+91 98264 99001', '23AABCP1199M5Z8', 'Indore', '4.6', '95000.00', '2026-11-26 12:51:31');

