-- SitePilot Master Construction System Database Dump
-- Generated on: 2026-11-27T13:29:58.112Z
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `approvals`;
CREATE TABLE `approvals` (
  `id` int NOT NULL AUTO_INCREMENT,
  `req_code` varchar(50) NOT NULL,
  `project_id` int NOT NULL,
  `request_type` varchar(100) NOT NULL,
  `title` varchar(200) NOT NULL,
  `submitted_by` varchar(100) NOT NULL,
  `amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `vendor_payee` varchar(150) DEFAULT NULL,
  `purpose` text,
  `priority` enum('LOW','MEDIUM','HIGH','CRITICAL') DEFAULT 'MEDIUM',
  `status` enum('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
  `action_by` varchar(100) DEFAULT NULL,
  `action_at` datetime DEFAULT NULL,
  `action_remarks` text,
  `reference_id` varchar(50) DEFAULT NULL,
  `reference_type` varchar(50) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `approvals_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `approvals` VALUES
  (1, 'APP-104', 1, 'Contractor RA Bill', 'Contractor RA Bill #04 - 4th Floor Slab', 'Er. Rajesh Verma (Project Manager)', '850000.00', 'Apex Civil Group', '4th Floor Slab completion running account bill with steel certification', 'HIGH', 'PENDING', NULL, NULL, NULL, NULL, NULL, '2026-11-27 16:08:22'),
  (2, 'APP-103', 1, 'Emergency Site Fuel', 'Emergency Diesel & Generator Fuel Supply', 'Suresh Patel (Site Supervisor)', '48000.00', 'Bharat Petroleum Depot', '300 Litres HSD for concrete pump and tower crane generator backup', 'CRITICAL', 'PENDING', NULL, NULL, NULL, NULL, NULL, '2026-11-27 16:08:22'),
  (3, 'APP-102', 2, 'Material Procurement', 'Flyash Bricks Procurement - 40,000 Batch', 'Er. Rajesh Verma (Project Manager)', '320000.00', 'Narmada Eco Bricks', '40,000 Bricks batch delivery for external peripheral wall masonry', 'MEDIUM', 'APPROVED', 'Mohit Patidar (Executive Owner)', '2026-11-26 14:30:00', 'Rates verified against agreed vendor contract. Disbursed.', NULL, NULL, '2026-11-27 16:08:22'),
  (4, 'APP-101', 2, 'Subcontractor Advance', 'Plumbing Subcontractor Mobilization Advance', 'Er. Ankit Sharma (Site Incharge)', '150000.00', 'Mahakal Piping Solutions', 'Mobilization advance for underground drainage layout & pipeline trenching', 'HIGH', 'APPROVED', 'Mohit Patidar (Owner)', '2026-11-27 16:12:05', 'Digitally authorized and released for disbursement.', NULL, NULL, '2026-11-27 16:08:22');

DROP TABLE IF EXISTS `boq_estimates`;
CREATE TABLE `boq_estimates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `item_code` varchar(50) DEFAULT NULL,
  `description` text NOT NULL,
  `category` varchar(50) DEFAULT 'General',
  `unit` varchar(20) NOT NULL,
  `estimated_qty` decimal(12,2) NOT NULL DEFAULT '0.00',
  `actual_qty` decimal(12,2) NOT NULL DEFAULT '0.00',
  `unit_rate` decimal(12,2) NOT NULL DEFAULT '0.00',
  `total_estimated` decimal(15,2) GENERATED ALWAYS AS ((`estimated_qty` * `unit_rate`)) STORED,
  `total_actual` decimal(15,2) GENERATED ALWAYS AS ((`actual_qty` * `unit_rate`)) STORED,
  `status` enum('UNDER_BUDGET','ON_TRACK','OVER_BUDGET') DEFAULT 'ON_TRACK',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `boq_estimates_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `boq_estimates` VALUES
  (1, 1, 'BOQ-RCC-01', 'M30 Grade Design Mix Concrete for Beams and Slabs', 'Concrete', 'Cu.M', '1800.00', '1540.00', '5800.00', '10440000.00', '8932000.00', 'ON_TRACK', '2026-11-26 12:51:31'),
  (2, 1, 'BOQ-STL-02', 'High Yield Strength Deformed Fe550D Steel Bars', 'Steel', 'Tons', '320.00', '290.00', '64500.00', '20640000.00', '18705000.00', 'ON_TRACK', '2026-11-26 12:51:31'),
  (3, 1, 'BOQ-BRK-03', 'AAC Lightweight Block Masonry in 1:4 Cement Mortar', 'Masonry', 'Cu.M', '850.00', '920.00', '3200.00', '2720000.00', '2944000.00', 'OVER_BUDGET', '2026-11-26 12:51:31'),
  (4, 2, 'BOQ-PLT-04', 'Double Coat External Sand-Faced Plaster (20mm thick)', 'Finishing', 'Sq.M', '4500.00', '2800.00', '240.00', '1080000.00', '672000.00', 'ON_TRACK', '2026-11-26 12:51:31');

DROP TABLE IF EXISTS `cash_book`;
CREATE TABLE `cash_book` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `entry_date` date NOT NULL,
  `type` enum('INFLOW','OUTFLOW') NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `category` varchar(100) NOT NULL,
  `recipient_payer` varchar(150) NOT NULL,
  `incharge_name` varchar(150) DEFAULT NULL,
  `voucher_no` varchar(50) DEFAULT NULL,
  `bill_no` varchar(100) DEFAULT NULL,
  `payment_mode` enum('CASH','UPI','CHEQUE','BANK_TRANSFER') DEFAULT 'CASH',
  `notes` text,
  `status` enum('VERIFIED','PENDING_VERIFICATION') DEFAULT 'VERIFIED',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `cash_book_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `cash_book` VALUES
  (1, 1, '2026-11-26', 'OUTFLOW', '4500.00', 'Site Refreshments & Labour Water', 'Indore Pure Water Supply', NULL, 'VOUCH-PETTY-01', NULL, 'CASH', 'Daily drinking water tanker delivery', 'VERIFIED', '2026-11-26 12:51:31'),
  (2, 1, '2026-11-26', 'OUTFLOW', '1850.00', 'Hardware & Fasteners', 'Laxmi Hardware Super Corridor', NULL, 'VOUCH-PETTY-02', NULL, 'CASH', 'Binding wire, nails and cutting discs', 'VERIFIED', '2026-11-26 12:51:31'),
  (3, 1, '2026-11-26', 'INFLOW', '50000.00', 'Head Office Imprest Float', 'Mohit Patidar (Owner Transfer)', NULL, 'IMPREST-2026-08', NULL, 'CASH', 'Weekly site petty cash imprest fund replenishment', 'VERIFIED', '2026-11-26 12:51:31'),
  (5, 1, '2026-11-27', 'OUTFLOW', '920.00', 'Site Tea & Refreshments', 'Sharma Tea Stall & Canteen', 'Er. Rajesh Verma', 'PETTY-2026-004', 'CASH-MEMO-8812', 'UPI', 'Worker tea and snacks during night raft slab concreting.', 'VERIFIED', '2026-11-27 18:22:36'),
  (6, 1, '2026-11-27', 'OUTFLOW', '3200.00', 'Local Tempo Cartage', 'Shree Ram Freight / Tempo Service', 'Er. Rajesh Verma', 'PETTY-2026-005', 'LR-77192', 'CASH', 'Emergency transport of scaffolding clamps from local depot.', 'VERIFIED', '2026-11-27 18:22:36'),
  (7, 2, '2026-11-27', 'INFLOW', '25000.00', 'Head Office Imprest Float', 'Central Accounts Transfer (RTGS)', 'Er. Manoj Verma', 'IMPREST-2026-09', 'UTR-HDFC09281', 'BANK_TRANSFER', 'Initial site petty cash float sanction for Project B foundation phase.', 'VERIFIED', '2026-11-27 18:22:36'),
  (8, 2, '2026-11-27', 'OUTFLOW', '1450.00', 'Medical & Safety Kit Refill', 'Apollo Pharmacy Super Corridor', 'Er. Manoj Verma', 'PETTY-2026-006', 'APL-INV-4412', 'UPI', 'Dressing bandages, antiseptic dettol, burnol, pain relief spray.', 'VERIFIED', '2026-11-27 18:22:36'),
  (9, 1, '2026-11-27', 'OUTFLOW', '650.00', 'Emergency Photostat & Blueprints', 'Sai Xerox Center Super Corridor', 'Er. Rajesh Verma', 'PETTY-TEST-007', 'INV-SAI-1102', 'UPI', 'Laminated structure layout drawings for site engineer handover.', 'VERIFIED', '2026-11-27 18:33:46');

DROP TABLE IF EXISTS `client_invoices`;
CREATE TABLE `client_invoices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `invoice_no` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `bill_type` enum('RA_BILL','TAX_INVOICE','MOBILIZATION_ADVANCE','FINAL_BILL') COLLATE utf8mb4_unicode_ci DEFAULT 'RA_BILL',
  `ra_bill_number` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT 'RA-01',
  `project_id` int NOT NULL,
  `client_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `client_gstin` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT '23AAACH7409R1ZZ',
  `billing_period_start` date DEFAULT NULL,
  `billing_period_end` date DEFAULT NULL,
  `invoice_date` date NOT NULL,
  `due_date` date DEFAULT NULL,
  `gross_work_done` decimal(15,2) NOT NULL DEFAULT '0.00',
  `retention_percent` decimal(5,2) DEFAULT '5.00',
  `retention_amount` decimal(15,2) DEFAULT '0.00',
  `tds_percent` decimal(5,2) DEFAULT '2.00',
  `tds_amount` decimal(15,2) DEFAULT '0.00',
  `net_taxable_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `gst_rate` decimal(5,2) DEFAULT '18.00',
  `cgst_amount` decimal(15,2) DEFAULT '0.00',
  `sgst_amount` decimal(15,2) DEFAULT '0.00',
  `igst_amount` decimal(15,2) DEFAULT '0.00',
  `total_invoice_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `paid_amount` decimal(15,2) DEFAULT '0.00',
  `payment_status` enum('UNPAID','PARTIALLY_PAID','PAID','OVERDUE') COLLATE utf8mb4_unicode_ci DEFAULT 'UNPAID',
  `work_scope_summary` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `invoice_no` (`invoice_no`),
  KEY `idx_project_id` (`project_id`),
  KEY `idx_invoice_no` (`invoice_no`),
  KEY `idx_status` (`payment_status`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `client_invoices` VALUES
  (1, 'RA/2026/01/SKYLN', 'RA_BILL', 'RA-04', 1, 'Skyline Infra Corp', '23AABCS1429P1ZK', '2026-01-01', '2026-01-31', '2026-02-02', '2026-02-25', '25000000.00', '5.00', '1250000.00', '2.00', '500000.00', '23250000.00', '18.00', '2092500.00', '2092500.00', '0.00', '27435000.00', '27435000.00', 'PAID', 'Tower A 8th Floor slab casting, shuttering, and reinforcement completion milestone certificate.', '2026-11-27 16:33:09'),
  (2, 'RA/2026/02/SKYLN', 'RA_BILL', 'RA-05', 1, 'Skyline Infra Corp', '23AABCS1429P1ZK', '2026-02-01', '2026-02-28', '2026-03-03', '2026-03-25', '18500000.00', '5.00', '925000.00', '2.00', '370000.00', '17205000.00', '18.00', '1548450.00', '1548450.00', '0.00', '20301900.00', '15000000.00', 'PARTIALLY_PAID', 'Tower A 9th Floor RCC beams casting and outer brickwork lintel level inspection bill.', '2026-11-27 16:33:09'),
  (3, 'RA/2026/03/HRZN', 'RA_BILL', 'RA-02', 2, 'Horizon Realty Group', '23AABCH8841M1ZY', '2026-02-15', '2026-03-15', '2026-03-20', '2026-04-10', '14000000.00', '5.00', '700000.00', '2.00', '280000.00', '13020000.00', '18.00', '1171800.00', '1171800.00', '0.00', '15363600.00', '0.00', 'UNPAID', 'Substructure foundation, boundary wall piling, and stormwater drainage installation.', '2026-11-27 16:33:09'),
  (4, 'INV/2026/ADV/METRO', 'MOBILIZATION_ADVANCE', 'ADV-01', 3, 'MP Metro Rail Corp', '23MPMRT0099Q1Z4', '2026-01-10', '2026-01-20', '2026-01-25', '2026-02-15', '35000000.00', '0.00', '0.00', '2.00', '700000.00', '34300000.00', '18.00', '3087000.00', '3087000.00', '0.00', '40474000.00', '40474000.00', 'PAID', 'Initial mobilization advance billing against bank guarantee submission as per contract clause 14.2.', '2026-11-27 16:33:09');

DROP TABLE IF EXISTS `daily_gang_muster`;
CREATE TABLE `daily_gang_muster` (
  `id` int NOT NULL AUTO_INCREMENT,
  `muster_code` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `gang_id` int NOT NULL,
  `project_id` int NOT NULL,
  `muster_date` date NOT NULL,
  `shift_timing` enum('DAY_SHIFT','NIGHT_SHIFT','OVERTIME') COLLATE utf8mb4_unicode_ci DEFAULT 'DAY_SHIFT',
  `present_count` int NOT NULL DEFAULT '0',
  `absent_count` int NOT NULL DEFAULT '0',
  `half_day_count` int NOT NULL DEFAULT '0',
  `overtime_hours` decimal(6,2) DEFAULT '0.00',
  `total_day_wage` decimal(15,2) NOT NULL DEFAULT '0.00',
  `payment_status` enum('PENDING','APPROVED','DISBURSED') COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `work_zone` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `supervisor_incharge` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `muster_code` (`muster_code`),
  KEY `idx_gang` (`gang_id`),
  KEY `idx_date` (`muster_date`),
  KEY `idx_status` (`payment_status`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `daily_gang_muster` VALUES
  (1, 'MUSTER-20261127-01', 1, 1, '2026-11-27', 'DAY_SHIFT', 17, 1, 0, '0.00', '12750.00', 'PENDING', 'Tower A - 8th Floor Slab', 'Er. Rajesh Verma', 'Beam shuttering completed on schedule.', '2026-11-27 17:08:03'),
  (2, 'MUSTER-20261127-02', 2, 1, '2026-11-27', 'DAY_SHIFT', 24, 1, 0, '8.00', '16960.00', 'APPROVED', 'Tower A - Outer Brickwork Lintel', 'Er. Rajesh Verma', 'Concrete pump gang pour completed.', '2026-11-27 17:08:03'),
  (3, 'MUSTER-20261127-03', 3, 2, '2026-11-27', 'DAY_SHIFT', 13, 1, 0, '0.00', '9360.00', 'DISBURSED', 'Block C - Internal Partition Walls', 'Er. Vikas Sharma', 'Weekly gang disbursement cleared.', '2026-11-27 17:08:03');

DROP TABLE IF EXISTS `daily_progress_reports`;
CREATE TABLE `daily_progress_reports` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `report_date` date NOT NULL,
  `weather` varchar(50) DEFAULT 'Clear / Sunny',
  `milestone_activity` varchar(150) DEFAULT NULL,
  `work_description` text,
  `progress_percent_achieved` int DEFAULT '0',
  `issues_or_delays` text,
  `supervisor_name` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `daily_progress_reports_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `daily_progress_reports` VALUES
  (1, 1, '2026-11-26', 'Clear / Sunny', 'Tower A - 9th Floor Slab Casting', 'Poured 110 cubic meters of M35 grade concrete. Shuttering and electrical conduits inspected by structural engineer.', 85, 'None. Work moving as per baseline schedule.', 'Er. Ankit Sharma (Site Incharge)', '2026-11-26 12:41:02'),
  (2, 2, '2026-11-26', 'Clear / Sunny', 'Block B - Facade Glazing & External Plaster', 'Installed double-glazed aluminium panels on east wing facade. Internal MEP conduit routing 80% done.', 60, 'None. On Track.', 'Er. Neeraj Verma', '2026-11-26 12:41:02'),
  (3, 3, '2026-11-26', 'Partly Cloudy', 'Pier P-14 Reinforcement & Shuttering', 'Pier cap steel reinforcement tying in progress. Awaiting clearance from utility line authority.', 35, 'Delayed: Underground pipeline relocation pending from municipal dept.', 'Er. Rajesh Chouhan', '2026-11-26 12:41:02'),
  (4, 4, '2026-11-26', 'Clear / Sunny', 'Warehouse Shed 3 - Pre-Engineered Roofing', 'Completed insulated PUF sandwich panel roofing. Floor epoxy leveling and road paving commenced.', 90, 'None. Almost Complete, handover next week.', 'Er. Vikas Malviya', '2026-11-26 12:41:02');

DROP TABLE IF EXISTS `daily_site_activity`;
CREATE TABLE `daily_site_activity` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `title` varchar(200) DEFAULT NULL,
  `activity_date` date NOT NULL,
  `shift` enum('DAY','NIGHT') DEFAULT 'DAY',
  `work_area` varchar(150) DEFAULT NULL,
  `tasks_performed` text NOT NULL,
  `materials_consumed` text,
  `manpower_count` int DEFAULT '0',
  `engineer_incharge` varchar(100) DEFAULT NULL,
  `weather` varchar(50) DEFAULT 'Clear / Sunny',
  `machinery_used` text,
  `contractor_agency` varchar(150) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'Completed',
  `notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `daily_site_activity_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `daily_site_activity` VALUES
  (1, 1, '5th Floor Slab Rebar & Conduits', '2026-11-26', 'DAY', 'Tower A - 5th Floor Slab', 'Reinforcement binding & conduit placing completed. Ready for concrete pour.', 'Cement: 250 bags, Steel: 4.5 tons', 38, 'Er. Ankit Sharma', 'Clear / Sunny', NULL, NULL, 'Completed', NULL, '2026-11-26 12:51:31'),
  (2, 2, 'Block 2 External Plaster & Curing', '2026-11-26', 'DAY', 'Block 2 External Wing', 'Exterior plaster base coat application and curing.', 'River Sand: 4 brass, PPC Cement: 40 bags', 24, 'Er. Neeraj Verma', 'Clear / Sunny', NULL, NULL, 'Completed', NULL, '2026-11-26 12:51:31'),
  (3, 4, NULL, '2026-11-26', 'DAY', 'Warehouse Bay 3 & 4', 'Pre-engineered steel portal erection and anchor bolting.', 'Anchor bolts: 120 sets, Diesel: 60 Litres', 18, 'Er. Sunil Chouhan', 'Clear / Sunny', NULL, NULL, 'Completed', NULL, '2026-11-26 12:51:31');

DROP TABLE IF EXISTS `documents`;
CREATE TABLE `documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `doc_title` varchar(150) NOT NULL,
  `doc_category` varchar(100) DEFAULT 'Permit/NOC',
  `file_path` varchar(255) DEFAULT NULL,
  `version` varchar(50) DEFAULT 'Rev 1.0',
  `file_type` varchar(50) DEFAULT 'PDF / DWG',
  `file_size` varchar(50) DEFAULT '5.2 MB',
  `description` text,
  `uploaded_by` varchar(100) DEFAULT 'Mohit Patidar',
  `status` enum('ACTIVE','PENDING_RENEWAL','EXPIRED') DEFAULT 'ACTIVE',
  `expiry_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `documents_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `documents` VALUES
  (1, 1, 'Town & Country Planning Approved Sanction Drawing', 'Municipal Sanction', 'uploads/skyline_sanction_tncp.pdf', 'Rev 1.0', 'PDF / DWG', '5.2 MB', NULL, 'Mohit Patidar', 'ACTIVE', '2029-03-31', '2026-11-26 12:51:31'),
  (2, 1, 'MP Pollution Control Board (MPPCB) Consent to Establish', 'Environmental NOC', 'uploads/mppcb_noc_indore.pdf', 'Rev 1.0', 'PDF / DWG', '5.2 MB', NULL, 'Mohit Patidar', 'ACTIVE', '2027-12-31', '2026-11-26 12:51:31'),
  (3, 1, 'Fire Safety Provisional NOC', 'Fire Safety', 'uploads/fire_noc_tower_a.pdf', 'Rev 1.0', 'PDF / DWG', '5.2 MB', NULL, 'Er. Ankit Sharma', 'PENDING_RENEWAL', '2026-12-15', '2026-11-26 12:51:31');

DROP TABLE IF EXISTS `equipment`;
CREATE TABLE `equipment` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `equipment_name` varchar(100) NOT NULL,
  `model_no` varchar(50) DEFAULT NULL,
  `ownership` enum('OWNED','RENTED') DEFAULT 'OWNED',
  `daily_rental_cost` decimal(10,2) DEFAULT '0.00',
  `fuel_litres_per_day` decimal(8,2) DEFAULT '0.00',
  `status` enum('OPERATIONAL','MAINTENANCE','IDLE') DEFAULT 'OPERATIONAL',
  `operator_name` varchar(100) DEFAULT NULL,
  `last_service_date` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `equipment_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `equipment` VALUES
  (1, 1, 'JCB 3DX Super Backhoe Loader', 'JCB-3DX-2024', 'OWNED', '3500.00', '45.00', 'OPERATIONAL', 'Ramesh Yadav (License #MP-09-2018)', '2026-11-15'),
  (2, 1, 'Ajax Fiori Concrete Transit Mixer 4000', 'AF-4000-HD', 'RENTED', '6200.00', '60.00', 'OPERATIONAL', 'Santosh Pal (License #MP-09-2015)', '2026-11-22'),
  (3, 1, 'Potain MC 85B Hammerhead Tower Crane', 'MC85B-50M', 'RENTED', '12500.00', '25.00', 'OPERATIONAL', 'Harish Chandra (Tower Operator)', '2026-11-20'),
  (4, 2, 'Tata Hitachi EX 200LC Hydraulic Excavator', 'EX200-LC', 'OWNED', '8500.00', '80.00', 'MAINTENANCE', 'Er. Rajesh Saini', '2026-11-24'),
  (5, 1, 'Ashok Leyland 1618 Tipper Dumper (16 Ton)', 'AL-TIP-1618', 'OWNED', '4200.00', '50.00', 'OPERATIONAL', 'Devendra Yadav', '2026-11-18');

DROP TABLE IF EXISTS `equipment_breakdown_logs`;
CREATE TABLE `equipment_breakdown_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ticket_no` varchar(50) NOT NULL,
  `equipment_id` int NOT NULL,
  `project_id` int NOT NULL,
  `breakdown_date` date NOT NULL,
  `breakdown_time` varchar(20) DEFAULT '10:30 AM',
  `issue_category` varchar(100) NOT NULL,
  `severity_level` enum('CRITICAL_STOPPAGE','MAJOR_FAULT','MINOR_ADJUSTMENT') DEFAULT 'CRITICAL_STOPPAGE',
  `downtime_hours` decimal(8,2) DEFAULT '0.00',
  `repair_status` enum('REPORTED','UNDER_REPAIR','WAITING_SPARES','RESOLVED_OPERATIONAL') DEFAULT 'UNDER_REPAIR',
  `mechanic_incharge` varchar(100) NOT NULL,
  `spares_replaced` text,
  `repair_cost` decimal(12,2) DEFAULT '0.00',
  `resolved_date` date DEFAULT NULL,
  `root_cause_remarks` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ticket_no` (`ticket_no`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `equipment_breakdown_logs` VALUES
  (1, 'BD-2026-001', 4, 2, '2026-11-24', '11:15 AM', 'Hydraulic System Failure', 'CRITICAL_STOPPAGE', '18.50', 'UNDER_REPAIR', 'Er. Rajesh Saini', 'Hydraulic main valve seal kit, pressure hose 3/4 inch', '14500.00', NULL, 'Hydraulic pressure dropped suddenly during deep pile drilling. Spares ordered from OEM distributor.', '2026-11-27 17:56:00'),
  (2, 'BD-2026-002', 2, 1, '2026-11-22', '03:40 PM', 'Engine Overheating / Coolant Leak', 'MAJOR_FAULT', '6.00', 'RESOLVED_OPERATIONAL', 'Vinod Auto Mechanics', 'Radiator hose clamp replaced, coolant topped up (8 litres)', '3200.00', '2026-11-22', 'Water pump belt tightened and radiator flush done. Machine restored to active concreting.', '2026-11-27 17:56:00'),
  (3, 'BD-2026-003', 3, 1, '2026-11-20', '09:00 AM', 'Electrical / Sensor Fault', 'MINOR_ADJUSTMENT', '2.50', 'RESOLVED_OPERATIONAL', 'Site Electrical Team', 'Load moment indicator sensor calibrated', '1200.00', '2026-11-20', 'Wind speed anemometer sensor reset and safety interlock tested. Passed safety inspection.', '2026-11-27 17:56:00');

DROP TABLE IF EXISTS `equipment_diesel_logs`;
CREATE TABLE `equipment_diesel_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `slip_no` varchar(50) NOT NULL,
  `equipment_id` int NOT NULL,
  `project_id` int NOT NULL,
  `issue_date` date NOT NULL,
  `fuel_quantity_litres` decimal(10,2) NOT NULL,
  `fuel_rate_per_litre` decimal(8,2) DEFAULT '92.50',
  `total_fuel_cost` decimal(12,2) NOT NULL,
  `hour_meter_reading` decimal(10,2) NOT NULL,
  `previous_hour_meter` decimal(10,2) DEFAULT '0.00',
  `hours_operated` decimal(10,2) DEFAULT '0.00',
  `fuel_economy` decimal(8,2) DEFAULT '0.00',
  `dispenser_incharge` varchar(100) DEFAULT 'Er. Manoj Verma',
  `tanker_vendor` varchar(100) DEFAULT 'Indian Oil Bowzer #4',
  `remarks` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slip_no` (`slip_no`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `equipment_diesel_logs` VALUES
  (1, 'DSL-2026-001', 1, 1, '2026-11-25', '45.00', '92.50', '4162.50', '1425.00', '1390.00', '35.00', '1.29', 'Er. Manoj Verma', 'Indian Oil Bowzer #4', 'Tank full dispensed for foundation trenching work.', '2026-11-27 17:56:00'),
  (2, 'DSL-2026-002', 2, 1, '2026-11-26', '60.00', '92.50', '5550.00', '2180.50', '2135.00', '45.50', '1.32', 'Er. Manoj Verma', 'Bharat Petroleum Site Tanker', 'Continuous pouring transit mixer replenishment.', '2026-11-27 17:56:00'),
  (3, 'DSL-2026-003', 4, 2, '2026-11-26', '80.00', '92.50', '7400.00', '890.00', '840.00', '50.00', '1.60', 'Kailash Sharma', 'Indian Oil Bowzer #4', 'Heavy pile boring rig refueling.', '2026-11-27 17:56:00'),
  (4, 'DSL-2026-004', 5, 1, '2026-11-27', '50.00', '92.50', '4625.00', '3450.00', '3405.00', '45.00', '1.11', 'Devendra Yadav', 'Site Fuel Depot #1', 'Dumper morning shift deployment.', '2026-11-27 17:56:00');

DROP TABLE IF EXISTS `expenses`;
CREATE TABLE `expenses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `category` enum('MATERIAL','LABOUR','EQUIPMENT','PERMITS','CONTRACTOR','CUSTOMER_PAYMENT','MISC') NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `payment_mode` enum('BANK_TRANSFER','UPI','CHEQUE','CASH') DEFAULT 'BANK_TRANSFER',
  `invoice_no` varchar(100) DEFAULT NULL,
  `vendor_payee` varchar(150) DEFAULT NULL,
  `expense_date` date NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `expenses_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `expenses` VALUES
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

DROP TABLE IF EXISTS `labour_attendance`;
CREATE TABLE `labour_attendance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `worker_name` varchar(100) NOT NULL,
  `category` enum('MASON','CARPENTER','BAR_BENDER','ELECTRICIAN','PLUMBER','GENERAL_LABOUR') DEFAULT 'GENERAL_LABOUR',
  `contractor_agency` varchar(100) DEFAULT NULL,
  `daily_wage` decimal(10,2) NOT NULL DEFAULT '500.00',
  `attendance_status` enum('PRESENT','ABSENT','HALF_DAY') DEFAULT 'PRESENT',
  `work_date` date NOT NULL,
  `payment_status` enum('PAID','PENDING') DEFAULT 'PENDING',
  `phone` varchar(20) DEFAULT NULL,
  `aadhaar_no` varchar(20) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `weekly_attendance` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `labour_attendance_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `labour_attendance` VALUES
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

DROP TABLE IF EXISTS `labour_gangs`;
CREATE TABLE `labour_gangs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `gang_code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `gang_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contractor_agency` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lead_mukadam_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lead_mukadam_phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `project_id` int NOT NULL,
  `trade_specialization` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'Civil & RCC',
  `total_workers_strength` int NOT NULL DEFAULT '10',
  `masons_count` int DEFAULT '2',
  `helpers_count` int DEFAULT '6',
  `bar_benders_count` int DEFAULT '1',
  `carpenters_count` int DEFAULT '1',
  `default_wage_rate` decimal(10,2) DEFAULT '650.00',
  `status` enum('ACTIVE_ON_SITE','DEMOBILIZED','ON_LEAVE') COLLATE utf8mb4_unicode_ci DEFAULT 'ACTIVE_ON_SITE',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `gang_code` (`gang_code`),
  KEY `idx_project` (`project_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `labour_gangs` VALUES
  (1, 'GANG-SKYLN-01', 'Om Shuttering & Scaffolding Gang', 'Om Construction & Shuttering', 'Mukadam Babulal', '+91 98260 11223', 1, 'Shuttering & Formwork', 18, 2, 10, 2, 4, '750.00', 'ACTIVE_ON_SITE', '2026-11-27 17:08:03'),
  (2, 'GANG-SKYLN-02', 'Devendra RCC Concreting Gang', 'Devendra Labour Supply', 'Mukadam Devendra Yadav', '+91 98260 44556', 1, 'Civil Structure & Concrete', 25, 6, 15, 2, 2, '680.00', 'ACTIVE_ON_SITE', '2026-11-27 17:08:03'),
  (3, 'GANG-HRZN-01', 'Arera Brickwork & Block Gang', 'Apex Builders Subcontract', 'Mukadam Munna Khan', '+91 98260 77889', 2, 'Brick Masonry & AAC Blocks', 14, 5, 8, 0, 1, '720.00', 'ACTIVE_ON_SITE', '2026-11-27 17:08:03'),
  (4, 'GANG-METRO-01', 'Metro Piling & Heavy Steel Gang', 'L&T Heavy Workforce', 'Mukadam Jagat Singh', '+91 98260 99001', 3, 'Steel Rebar Tying & Piling', 22, 1, 8, 11, 2, '820.00', 'ACTIVE_ON_SITE', '2026-11-27 17:08:03');

DROP TABLE IF EXISTS `materials`;
CREATE TABLE `materials` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `material_name` varchar(100) NOT NULL,
  `category` varchar(50) DEFAULT NULL,
  `unit` varchar(20) DEFAULT NULL,
  `current_stock` decimal(10,2) DEFAULT '0.00',
  `min_threshold` decimal(10,2) DEFAULT '10.00',
  `unit_price` decimal(10,2) DEFAULT '0.00',
  `supplier_name` varchar(100) DEFAULT NULL,
  `last_restocked` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `materials_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `materials` VALUES
  (1, 1, 'UltraTech 53G Cement', 'Cement', 'Bags', '1440.00', '500.00', '390.00', 'UltraTech Depot Indore', '2026-11-26 14:18:48'),
  (2, 1, 'Tata Tiscon Fe550D Sariya (16mm)', 'Steel', 'Tons', '38.50', '15.00', '64500.00', 'Tata Tiscon Distributors', '2026-11-26 12:41:02'),
  (3, 1, 'Red Clay Bricks (Class 1)', 'Bricks', 'Pieces', '8500.00', '10000.00', '9.50', 'Malwa Brick Kiln (Low Stock Alert)', '2026-11-26 12:41:02'),
  (4, 2, 'Ambuja PPC Cement', 'Cement', 'Bags', '280.00', '400.00', '375.00', 'Bhopal Cement Agency (Low Stock Alert)', '2026-11-26 12:41:02'),
  (5, 2, 'Jindal Panther TMT Sariya (12mm)', 'Steel', 'Tons', '18.00', '10.00', '62000.00', 'Jindal Steel Bhopal', '2026-11-26 12:41:02'),
  (6, 3, 'AAC Lightweight Blocks', 'Bricks', 'Pieces', '4500.00', '1500.00', '72.00', 'Siporex Ujjain', '2026-11-26 12:41:02'),
  (7, 4, 'River Sand (Coarse)', 'Aggregates', 'Brass', '120.00', '30.00', '5200.00', 'Narmada Sand Supplies', '2026-11-26 12:41:02'),
  (8, 1, 'Kavach Water Proofing Compound', 'Chemicals', 'Liters', '35.00', '50.00', '450.00', 'Dr Fixit Depot Indore', '2026-11-26 14:26:12');

DROP TABLE IF EXISTS `project_tasks`;
CREATE TABLE `project_tasks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `task_name` varchar(150) NOT NULL,
  `phase` varchar(100) DEFAULT 'Superstructure',
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `progress_percent` int DEFAULT '0',
  `weightage` int DEFAULT '15',
  `assigned_to` varchar(100) DEFAULT NULL,
  `priority` enum('LOW','MEDIUM','HIGH','CRITICAL') DEFAULT 'MEDIUM',
  `status` enum('TODO','IN_PROGRESS','REVIEW','COMPLETED') DEFAULT 'TODO',
  `billing_trigger` varchar(150) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `project_tasks_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `project_tasks` VALUES
  (1, 1, 'Substructure & Foundation Footing', 'Foundation', '2025-01-15', '2025-04-30', 100, 20, 'Apex Civil Team', 'HIGH', 'COMPLETED', 'Demand Note #01 (Excavation Sign-off)', '2026-11-26 12:51:31'),
  (2, 1, 'Tower Superstructure RCC (Floors 1-6)', 'Superstructure', '2025-05-01', '2026-03-31', 85, 30, 'Apex Structural Dept', 'CRITICAL', 'IN_PROGRESS', 'Demand Note #02 (RCC Frame Slab)', '2026-11-26 12:51:31'),
  (3, 1, 'Facade Glazing & Curtain Wall Installation', 'Finishing', '2026-04-01', '2026-09-30', 10, 15, 'Glass Tech Contractors', 'MEDIUM', 'TODO', 'Demand Note #03 (Facade & Plaster)', '2026-11-26 12:51:31'),
  (4, 2, 'Foundation & Basement Retaining Walls', 'Superstructure', '2025-06-20', '2025-10-15', 100, 15, 'Shree Ram Foundation Wing', 'HIGH', 'COMPLETED', NULL, '2026-11-26 12:51:31'),
  (5, 2, 'Brick Masonry & Internal Plastering', 'Superstructure', '2025-10-20', '2026-05-15', 60, 15, 'Shree Ram Finishing Wing', 'MEDIUM', 'IN_PROGRESS', NULL, '2026-11-26 12:51:31'),
  (6, 1, 'Piling & Raft Reinforcement Inspection', 'Foundation & Substructure', '2026-11-27', '2026-11-27', 45, 12, 'Er. Rajesh Verma', 'HIGH', 'IN_PROGRESS', '1', '2026-11-27 14:52:38');

DROP TABLE IF EXISTS `projects`;
CREATE TABLE `projects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_name` varchar(150) NOT NULL,
  `project_code` varchar(50) NOT NULL,
  `site_location` varchar(200) DEFAULT NULL,
  `client_name` varchar(100) DEFAULT NULL,
  `contractor_name` varchar(100) DEFAULT NULL,
  `budget` decimal(15,2) NOT NULL DEFAULT '0.00',
  `spent` decimal(15,2) DEFAULT '0.00',
  `start_date` date DEFAULT NULL,
  `completion_date` date DEFAULT NULL,
  `status` enum('PLANNING','IN_PROGRESS','ON_HOLD','COMPLETED') DEFAULT 'IN_PROGRESS',
  `progress_percent` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `project_code` (`project_code`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `projects` VALUES
  (1, 'Skyline Commercial Hub (Project A)', 'PRJ-IND-01', 'Super Corridor, Indore', 'Skyline Infra Corp', 'Apex Builders Pvt Ltd', '125000000.00', '98001250.00', '2025-01-10', '2026-12-30', 'IN_PROGRESS', 85, '2026-11-26 12:41:02'),
  (2, 'Grand Horizon Enclave (Project B)', 'PRJ-BHO-02', 'Arera Hills, Bhopal', 'Horizon Realty Group', 'Shree Ram Construction', '85000000.00', '48150000.00', '2025-06-15', '2027-04-15', 'IN_PROGRESS', 60, '2026-11-26 12:41:02'),
  (3, 'Mahakal Metro Package (Project C)', 'PRJ-UJJ-03', 'Nanakheda Ring Road, Ujjain', 'MP Metro Rail Corp', 'L&T Heavy Civil', '240000000.00', '92000000.00', '2025-08-01', '2028-06-30', 'ON_HOLD', 35, '2026-11-26 12:41:02'),
  (4, 'Chamunda Industrial Park (Project D)', 'PRJ-DEW-04', 'Industrial Area, Dewas', 'Dewas Mega Logistics', 'Malwa Infrastructure Ltd', '65000000.00', '56000000.00', '2024-11-01', '2026-11-30', 'IN_PROGRESS', 90, '2026-11-26 12:41:02'),
  (5, 'Palm Residency (Phase 1)', 'PRJ-PALM-05', 'Bicholi Mardana, Indore', 'Palm Greens Real Estate', 'Om Construction & Shuttering Gang', '182000000.00', '0.00', NULL, NULL, 'IN_PROGRESS', 45, '2026-11-26 16:14:09'),
  (6, 'Skyline Tower (Tower B)', 'PRJ-TWR-06', 'Vijay Nagar, Indore', 'Skyline Infra Corp', 'Verma Shuttering Works', '215000000.00', '0.00', NULL, NULL, 'IN_PROGRESS', 45, '2026-11-26 16:14:09'),
  (7, 'Green Avenue Luxury Villas', 'PRJ-GRN-07', 'Rau-Pithampur Road, Indore', 'Avenue Housing Group', 'Bhopal Manpower Agency', '133000000.00', '0.00', NULL, NULL, 'IN_PROGRESS', 45, '2026-11-26 16:14:09'),
  (8, 'Marina Villas Waterfront', 'PRJ-MAR-08', 'Kolar Dam Road, Bhopal', 'Marina Habitat Developers', 'Malwa Infrastructure Ltd', '154000000.00', '0.00', NULL, NULL, 'IN_PROGRESS', 45, '2026-11-26 16:14:09');

DROP TABLE IF EXISTS `purchase_orders`;
CREATE TABLE `purchase_orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `po_number` varchar(50) NOT NULL,
  `project_id` int DEFAULT NULL,
  `vendor_id` int DEFAULT NULL,
  `items_summary` text NOT NULL,
  `total_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `status` enum('PENDING_APPROVAL','APPROVED','DISPATCHED','DELIVERED','REJECTED') DEFAULT 'PENDING_APPROVAL',
  `approval_by` varchar(100) DEFAULT 'Mohit Patidar (Owner)',
  `delivery_date` date DEFAULT NULL,
  `notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `po_number` (`po_number`),
  KEY `project_id` (`project_id`),
  KEY `vendor_id` (`vendor_id`),
  CONSTRAINT `purchase_orders_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL,
  CONSTRAINT `purchase_orders_ibfk_2` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `purchase_orders` VALUES
  (1, 'PO-2026-081', 1, 1, 'UltraTech 53G Cement (1,200 Bags)', '468000.00', 'APPROVED', 'Mohit Patidar (Owner)', '2026-11-20', 'Urgent pour requirement for 5th floor slab', '2026-11-26 12:51:31'),
  (2, 'PO-2026-080', 1, 2, 'Fe550D TMT 16mm Rebars (25 Tons)', '1612500.00', 'DISPATCHED', 'Mohit Patidar (Owner)', '2026-11-22', 'Test certificates required on delivery', '2026-11-26 12:51:31'),
  (3, 'PO-2026-079', 2, 3, 'River Coarse Sand (80 Brass)', '416000.00', 'PENDING_APPROVAL', 'Awaiting Owner Sign', '2026-11-27', 'Delivery at Arera Hills Bhopal site', '2026-11-26 12:51:31'),
  (4, 'PO-2026-078', 3, 5, 'FR PVC Conduits & High Tension Cables', '185000.00', 'APPROVED', 'Mohit Patidar (Owner)', '2026-11-18', 'Approved as per electrical spec sheet', '2026-11-26 12:51:31');

DROP TABLE IF EXISTS `retention_deposits`;
CREATE TABLE `retention_deposits` (
  `id` int NOT NULL AUTO_INCREMENT,
  `deposit_code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `deposit_type` enum('CLIENT_RETENTION','CONTRACTOR_RETENTION','EMD_SECURITY_DEPOSIT','PERFORMANCE_BG') COLLATE utf8mb4_unicode_ci NOT NULL,
  `project_id` int NOT NULL,
  `party_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `party_role` enum('CLIENT_DEVELOPER','SUBCONTRACTOR','GOVT_AUTHORITY') COLLATE utf8mb4_unicode_ci DEFAULT 'CLIENT_DEVELOPER',
  `reference_invoice_id` int DEFAULT NULL,
  `contract_reference` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `deduction_date` date NOT NULL,
  `retention_rate_pct` decimal(5,2) DEFAULT '5.00',
  `amount_held` decimal(15,2) NOT NULL DEFAULT '0.00',
  `dlp_months` int DEFAULT '12',
  `release_due_date` date NOT NULL,
  `released_amount` decimal(15,2) DEFAULT '0.00',
  `status` enum('HELD_IN_ESCROW','PARTIALLY_RELEASED','FULLY_RELEASED','FORFEITED') COLLATE utf8mb4_unicode_ci DEFAULT 'HELD_IN_ESCROW',
  `bank_name` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bg_instrument_no` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `deposit_code` (`deposit_code`),
  KEY `idx_project_id` (`project_id`),
  KEY `idx_status` (`status`),
  KEY `idx_due_date` (`release_due_date`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `retention_deposits` VALUES
  (1, 'RET-2026-SKYLN-01', 'CLIENT_RETENTION', 1, 'Skyline Infra Corp', 'CLIENT_DEVELOPER', NULL, 'TWR-A/CIVIL/2025/C-01', '2026-02-02', '5.00', '1250000.00', 12, '2027-02-02', '0.00', 'HELD_IN_ESCROW', 'State Bank of India', 'FD-SBI-99120', '5% Defect Liability Period retention deducted by developer against RA-04 invoice.', '2026-11-27 16:50:19'),
  (2, 'RET-2026-SKYLN-02', 'CLIENT_RETENTION', 1, 'Skyline Infra Corp', 'CLIENT_DEVELOPER', NULL, 'TWR-A/CIVIL/2025/C-01', '2026-03-03', '5.00', '925000.00', 12, '2027-03-03', '0.00', 'HELD_IN_ESCROW', 'State Bank of India', 'FD-SBI-99124', '5% DLP retention held against RA-05 RCC structural milestone certificate.', '2026-11-27 16:50:19'),
  (3, 'SEC-2026-OM-01', 'CONTRACTOR_RETENTION', 1, 'Om Construction & Shuttering Gang', 'SUBCONTRACTOR', NULL, 'SC-OM-SHUTTERING-2025', '2026-01-15', '5.00', '480000.00', 6, '2026-07-15', '240000.00', 'PARTIALLY_RELEASED', 'HDFC Bank', 'CHQ-HDFC-8819', '5% retention on subcontractor shuttering bills, 50% released post de-shuttering inspection.', '2026-11-27 16:50:19'),
  (4, 'EMD-2026-MPM-01', 'EMD_SECURITY_DEPOSIT', 3, 'MP Metro Rail Corp', 'GOVT_AUTHORITY', NULL, 'METRO-PKG-UJJ-2025', '2025-08-10', '2.00', '4800000.00', 24, '2027-08-10', '0.00', 'HELD_IN_ESCROW', 'Punjab National Bank', 'BG-PNB-2025-771', 'Earnest Money Deposit (EMD) converted to Performance Bank Guarantee under tender conditions.', '2026-11-27 16:50:19'),
  (5, 'RET-2025-HRZN-01', 'CLIENT_RETENTION', 2, 'Horizon Realty Group', 'CLIENT_DEVELOPER', NULL, 'HRZN-ARERA-2025/08', '2025-10-15', '5.00', '700000.00', 12, '2026-10-15', '700000.00', 'FULLY_RELEASED', 'ICICI Bank', 'RTGS-ICICI-4412', 'Substructure foundation DLP completed with 0 snags. 100% retention funds released.', '2026-11-27 16:50:19');

DROP TABLE IF EXISTS `safety_inspections`;
CREATE TABLE `safety_inspections` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `audit_type` varchar(50) NOT NULL DEFAULT 'SAFETY',
  `inspection_date` date NOT NULL,
  `inspector_name` varchar(100) NOT NULL,
  `category` varchar(100) NOT NULL DEFAULT 'PPE_COMPLIANCE',
  `score` int NOT NULL DEFAULT '95',
  `status` varchar(50) NOT NULL DEFAULT 'PASSED',
  `severity_priority` varchar(50) NOT NULL DEFAULT 'MEDIUM',
  `findings` text,
  `location_area` varchar(200) DEFAULT NULL,
  `assigned_contractor` varchar(150) DEFAULT NULL,
  `corrective_action` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `safety_inspections_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `safety_inspections` VALUES
  (1, 1, 'SAFETY', '2026-11-26', 'Er. Rajiv Saxena', 'PPE_COMPLIANCE', 95, 'PASSED', 'MEDIUM', 'All 48 workers equipped with ISI helmets and safety boots on floor 5.', NULL, NULL, 'None needed.', '2026-11-26 12:51:31'),
  (2, 1, 'SAFETY', '2026-11-26', 'Er. Rajiv Saxena', 'SCAFFOLDING', 95, 'MINOR_SNAG', 'MEDIUM', 'Edge protection toe boards missing on eastern external scaffold.', NULL, NULL, 'Issued contractor notice to install within 4 hours.', '2026-11-26 12:51:31'),
  (3, 2, 'SAFETY', '2026-11-26', 'Er. Sunil Chouhan', 'ELECTRICAL_SAFETY', 95, 'PASSED', 'MEDIUM', 'Earth leakage circuit breakers (ELCB) tested and operational at main DB box.', NULL, NULL, 'Regular weekly check logged.', '2026-11-26 12:51:31'),
  (4, 1, 'QUALITY', '2026-11-25', 'Er. Rajesh Verma', 'Masonry / Tiling', 85, 'OPEN', 'MEDIUM', 'Tile grouting void and hairline crack in shower area', 'Tower A, Flat 302, Master Bath', 'Rameshwar Tiling Agency', 'Re-grout with waterproof epoxy filler and inspect tile bonding', '2026-11-27 14:55:02'),
  (5, 1, 'QUALITY', '2026-11-26', 'Er. Amit Joshi', 'Finishing / Paint', 92, 'RESOLVED', 'LOW', 'Electrical switch plate misalignment & paint spray marks', 'Corridor 4th Floor', 'Apex Painters', 'Clean switch plates and realign mounting screws', '2026-11-27 14:55:02'),
  (6, 2, 'QUALITY', '2026-11-26', 'Er. Sunil Chouhan', 'Stone Work', 78, 'IN_PROGRESS', 'HIGH', 'Granite skirting chipping at main entrance threshold', 'Tower B Main Lobby', 'Royal Granite Works', 'Replace 2 chipped granite tiles before floor buffing', '2026-11-27 14:55:02'),
  (7, 2, 'QUALITY', '2026-11-27', 'Er. Rajiv Saxena', 'Concrete Finishing', 65, 'IN_PROGRESS', 'CRITICAL', 'Honeycombing void on lower soffit of pier cap', 'Pier Cap 48 Anchor Pocket', 'Apex Civil Group', 'Apply high-strength non-shrink micro-concrete grouting with cube testing', '2026-11-27 14:55:02');

DROP TABLE IF EXISTS `site_staff`;
CREATE TABLE `site_staff` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `role` enum('PROJECT_MANAGER','SITE_MANAGER','SITE_ENGINEER','ACCOUNTANT','SUPERVISOR','SAFETY_OFFICER','STORE_KEEPER') NOT NULL,
  `project_id` int DEFAULT NULL,
  `phone` varchar(20) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `monthly_salary` decimal(12,2) NOT NULL DEFAULT '0.00',
  `bank_account_no` varchar(50) DEFAULT NULL,
  `ifsc_code` varchar(20) DEFAULT NULL,
  `pan_no` varchar(20) DEFAULT NULL,
  `joining_date` date DEFAULT NULL,
  `status` enum('ACTIVE','ON_LEAVE','RESIGNED') DEFAULT 'ACTIVE',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `site_staff_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `site_staff` VALUES
  (1, 'Er. Ankit Sharma', 'SITE_MANAGER', 1, '+91 98260 11990', 'ankit.sharma@sitepilot.com', '65000.00', '501004128912', 'HDFC0001234', 'ABCPS1234A', '2024-01-15', 'ACTIVE', '2026-11-26 12:59:33'),
  (2, 'Er. Neeraj Verma', 'SITE_MANAGER', 2, '+91 98260 22881', 'neeraj.verma@sitepilot.com', '60000.00', '912020011456', 'SBIN0000300', 'BCDEV5678B', '2024-03-01', 'ACTIVE', '2026-11-26 12:59:33'),
  (3, 'Rajesh Chouhan', 'PROJECT_MANAGER', 1, '+91 98260 33772', 'rajesh.chouhan@sitepilot.com', '95000.00', '081202001923', 'ICIC0000101', 'CHOUH8811K', '2023-06-10', 'ACTIVE', '2026-11-26 12:59:33'),
  (4, 'Sunil Patidar', 'ACCOUNTANT', 1, '+91 98260 44663', 'sunil.acc@sitepilot.com', '45000.00', '332101009112', 'BARB0INDORE', 'PATID3344P', '2024-05-20', 'ACTIVE', '2026-11-26 12:59:33'),
  (5, 'Er. Sunil Chouhan', 'SITE_ENGINEER', 4, '+91 98260 55554', 'sunil.eng@sitepilot.com', '40000.00', '441029381209', 'KKBK0000721', 'SUNIL9900L', '2024-08-01', 'ACTIVE', '2026-11-26 12:59:33'),
  (6, 'Er. Gopal Sharma', 'SUPERVISOR', 3, '+91 98260 66445', 'gopal.sup@sitepilot.com', '32000.00', '110200391283', 'PUNB0123400', 'GOPAL7722M', '2024-09-15', 'ACTIVE', '2026-11-26 12:59:33');

DROP TABLE IF EXISTS `staff_attendance`;
CREATE TABLE `staff_attendance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `staff_id` int NOT NULL,
  `project_id` int DEFAULT NULL,
  `attendance_date` date NOT NULL,
  `status` varchar(32) DEFAULT 'PRESENT',
  `check_in_time` time DEFAULT NULL,
  `check_out_time` time DEFAULT NULL,
  `marked_by` varchar(100) DEFAULT 'Super Admin (Mohit Patidar)',
  `remarks` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_staff_day` (`staff_id`,`attendance_date`),
  KEY `project_id` (`project_id`),
  CONSTRAINT `staff_attendance_ibfk_1` FOREIGN KEY (`staff_id`) REFERENCES `site_staff` (`id`) ON DELETE CASCADE,
  CONSTRAINT `staff_attendance_ibfk_2` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `staff_attendance` VALUES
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

DROP TABLE IF EXISTS `staff_payroll`;
CREATE TABLE `staff_payroll` (
  `id` int NOT NULL AUTO_INCREMENT,
  `staff_id` int NOT NULL,
  `salary_month` varchar(20) NOT NULL,
  `base_salary` decimal(12,2) NOT NULL,
  `site_allowance` decimal(10,2) DEFAULT '0.00',
  `overtime_bonus` decimal(10,2) DEFAULT '0.00',
  `deductions` decimal(10,2) DEFAULT '0.00',
  `net_payable` decimal(12,2) GENERATED ALWAYS AS ((((`base_salary` + `site_allowance`) + `overtime_bonus`) - `deductions`)) STORED,
  `payment_status` enum('PAID','PENDING','PROCESSING') DEFAULT 'PENDING',
  `payment_mode` enum('BANK_TRANSFER','UPI','CHEQUE','CASH') DEFAULT 'BANK_TRANSFER',
  `transaction_ref` varchar(100) DEFAULT NULL,
  `disbursed_date` date DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `staff_id` (`staff_id`),
  CONSTRAINT `staff_payroll_ibfk_1` FOREIGN KEY (`staff_id`) REFERENCES `site_staff` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `staff_payroll` VALUES
  (1, 1, 'Nov 2026', '65000.00', '5000.00', '2000.00', '1500.00', '70500.00', 'PAID', 'BANK_TRANSFER', 'HDFC-NEFT-99120', '2026-11-25', 'Monthly salary processed with site visit allowance', '2026-11-26 12:59:33'),
  (2, 2, 'Nov 2026', '60000.00', '4000.00', '0.00', '1200.00', '62800.00', 'PAID', 'BANK_TRANSFER', 'SBI-RTGS-88310', '2026-11-25', 'Monthly salary processed', '2026-11-26 12:59:33'),
  (3, 3, 'Nov 2026', '95000.00', '8000.00', '0.00', '2500.00', '100500.00', 'PAID', 'BANK_TRANSFER', 'ICICI-NEFT-77219', '2026-11-25', 'Senior management remuneration', '2026-11-26 12:59:33'),
  (4, 4, 'Nov 2026', '45000.00', '2000.00', '1500.00', '1000.00', '47500.00', 'PENDING', 'BANK_TRANSFER', NULL, NULL, 'Awaiting approval by Owner', '2026-11-26 12:59:33'),
  (5, 5, 'Nov 2026', '40000.00', '3000.00', '0.00', '800.00', '42200.00', 'PENDING', 'BANK_TRANSFER', NULL, NULL, 'Dewas site engineer salary verification pending', '2026-11-26 12:59:33');

DROP TABLE IF EXISTS `subcontractor_measurements`;
CREATE TABLE `subcontractor_measurements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `mb_number` varchar(50) NOT NULL,
  `ra_slip_number` varchar(50) DEFAULT NULL,
  `project_id` int NOT NULL,
  `subcontractor_name` varchar(150) NOT NULL,
  `trade_work_type` varchar(100) NOT NULL,
  `location_zone` varchar(150) NOT NULL,
  `measurement_date` date NOT NULL,
  `number_of_items` decimal(10,2) DEFAULT '1.00',
  `length_val` decimal(10,2) DEFAULT '0.00',
  `breadth_val` decimal(10,2) DEFAULT '0.00',
  `depth_height_val` decimal(10,2) DEFAULT '0.00',
  `measured_quantity` decimal(12,3) NOT NULL,
  `unit_of_measure` varchar(30) DEFAULT 'sq.m',
  `unit_rate` decimal(12,2) NOT NULL,
  `gross_amount` decimal(14,2) NOT NULL,
  `retention_pct` decimal(5,2) DEFAULT '5.00',
  `tds_pct` decimal(5,2) DEFAULT '2.00',
  `net_payable_amount` decimal(14,2) NOT NULL,
  `paid_amount` decimal(14,2) DEFAULT '0.00',
  `certified_by_engineer` varchar(100) DEFAULT 'Er. Rajesh Verma',
  `verified_by_pm` varchar(100) DEFAULT 'Er. Mohit Patidar',
  `billing_status` varchar(30) DEFAULT 'CERTIFIED',
  `payment_date` date DEFAULT NULL,
  `remarks` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `mb_number` (`mb_number`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `subcontractor_measurements` VALUES
  (1, 'MB-2026-001', 'RA-SLIP-01', 1, 'Om Shuttering Works', 'Formwork & Shuttering', 'Tower A - 5th Floor Slab & Beams', '2026-11-20', '1.00', '30.00', '15.00', '1.00', '450.000', 'sq.m', '280.00', '126000.00', '5.00', '2.00', '117180.00', '117180.00', 'Er. Rajesh Verma', 'Er. Mohit Patidar', 'SETTLED', '2026-11-22', 'Ply shuttering passed line and level inspection. Fully paid.', '2026-11-27 17:25:32'),
  (2, 'MB-2026-002', 'RA-SLIP-02', 1, 'Apex Tiling & Flooring', 'Vitrified Tile Flooring 800x800', 'Tower B - 3rd Floor Flats 301-304', '2026-11-24', '4.00', '10.00', '8.00', '1.00', '320.000', 'sq.m', '420.00', '134400.00', '5.00', '2.00', '124992.00', '0.00', 'Er. Rajesh Verma', 'Er. Mohit Patidar', 'PASSED_FOR_PAYMENT', NULL, 'Spacer joint 3mm verified. Deduction of 5% retention held in escrow.', '2026-11-27 17:25:32'),
  (3, 'MB-2026-003', 'RA-SLIP-03', 2, 'Sharma Plastering Agency', 'Internal Gypsum Plaster 12mm', 'Tower C - 2nd Floor Corridors & Lobbies', '2026-11-26', '1.00', '85.00', '8.00', '1.00', '680.000', 'sq.m', '185.00', '125800.00', '5.00', '2.00', '116994.00', '0.00', 'Er. Vikram Sharma', 'Er. Rajesh Verma', 'CERTIFIED', NULL, 'Right angle and plumb checked. Ready for bill clearance.', '2026-11-27 17:25:32'),
  (4, 'MB-2026-004', 'RA-SLIP-04', 1, 'Babulal Steel Tying Gang', 'Bar Bending & Rebar Fabrication', 'Tower A - 6th Floor Columns & Shear Wall', '2026-11-27', '1.00', '1.00', '1.00', '1.00', '12.500', 'MT', '6500.00', '81250.00', '5.00', '2.00', '75562.50', '0.00', 'Er. Rajesh Verma', 'Er. Mohit Patidar', 'CERTIFIED', NULL, 'Cover blocks 50mm and chair spacing checked. Verified by field engineer.', '2026-11-27 17:25:32');

DROP TABLE IF EXISTS `vendors`;
CREATE TABLE `vendors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `vendor_name` varchar(150) NOT NULL,
  `category` varchar(100) DEFAULT 'General Supplies',
  `contact_person` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `gst_number` varchar(30) DEFAULT NULL,
  `city` varchar(100) DEFAULT 'Indore',
  `rating` decimal(2,1) DEFAULT '4.5',
  `pending_dues` decimal(15,2) DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `vendors` VALUES
  (1, 'UltraTech Cements Ltd', 'Cement Supply', 'Rajeev Agrawal', '+91 98260 11223', '23AABCU1234F1Z1', 'Indore', '4.8', '450000.00', '2026-11-26 12:51:31'),
  (2, 'Tata Tiscon Distributors', 'Steel / Rebars', 'Sunil Mittal', '+91 98261 44556', '23AABCT9988G2Z3', 'Indore', '4.9', '1250000.00', '2026-11-26 12:51:31'),
  (3, 'Narmada Aggregate Supplies', 'Sand & Crushed Aggregates', 'Dharmendra Yadav', '+91 94250 88990', '23AABCN5544H3Z5', 'Dewas', '4.5', '85000.00', '2026-11-26 12:51:31'),
  (4, 'Siporex AAC India', 'Bricks & Blocks', 'Kailash Chouhan', '+91 98263 77112', '23AABCS3322K4Z7', 'Bhopal', '4.7', '180000.00', '2026-11-26 12:51:31'),
  (5, 'Polycab Electricals Depot', 'Cables & Electrics', 'Ravi Kant', '+91 98264 99001', '23AABCP1199M5Z8', 'Indore', '4.6', '95000.00', '2026-11-26 12:51:31');

SET FOREIGN_KEY_CHECKS = 1;
