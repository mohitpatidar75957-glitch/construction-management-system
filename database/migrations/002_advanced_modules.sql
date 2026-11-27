-- Migration 002: Advanced Modules Schema for SitePilot
USE construction_db;

-- 1. Vendors / Suppliers
CREATE TABLE IF NOT EXISTS vendors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vendor_name VARCHAR(150) NOT NULL,
  category VARCHAR(100) DEFAULT 'General Supplies',
  contact_person VARCHAR(100),
  phone VARCHAR(20),
  gst_number VARCHAR(30),
  city VARCHAR(100) DEFAULT 'Indore',
  rating DECIMAL(2,1) DEFAULT 4.5,
  pending_dues DECIMAL(15,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Purchase Orders (PO)
CREATE TABLE IF NOT EXISTS purchase_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  po_number VARCHAR(50) UNIQUE NOT NULL,
  project_id INT,
  vendor_id INT,
  items_summary TEXT NOT NULL,
  total_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  status ENUM('PENDING_APPROVAL', 'APPROVED', 'DISPATCHED', 'DELIVERED', 'REJECTED') DEFAULT 'PENDING_APPROVAL',
  approval_by VARCHAR(100) DEFAULT 'Mohit Patidar (Owner)',
  delivery_date DATE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL,
  FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE SET NULL
);

-- 3. Daily Site Activity (DSR)
CREATE TABLE IF NOT EXISTS daily_site_activity (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT,
  activity_date DATE NOT NULL,
  shift ENUM('DAY', 'NIGHT') DEFAULT 'DAY',
  work_area VARCHAR(150),
  tasks_performed TEXT NOT NULL,
  materials_consumed TEXT,
  manpower_count INT DEFAULT 0,
  engineer_incharge VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

-- 4. Tasks & Gantt Timeline
CREATE TABLE IF NOT EXISTS project_tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  task_name VARCHAR(150) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  progress_percent INT DEFAULT 0,
  assigned_to VARCHAR(100),
  priority ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') DEFAULT 'MEDIUM',
  status ENUM('TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED') DEFAULT 'TODO',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 5. BOQ & Cost Estimates
CREATE TABLE IF NOT EXISTS boq_estimates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  item_code VARCHAR(50),
  description TEXT NOT NULL,
  unit VARCHAR(20) NOT NULL,
  estimated_qty DECIMAL(12,2) NOT NULL DEFAULT 0,
  actual_qty DECIMAL(12,2) NOT NULL DEFAULT 0,
  unit_rate DECIMAL(12,2) NOT NULL DEFAULT 0,
  total_estimated DECIMAL(15,2) GENERATED ALWAYS AS (estimated_qty * unit_rate) STORED,
  total_actual DECIMAL(15,2) GENERATED ALWAYS AS (actual_qty * unit_rate) STORED,
  status ENUM('UNDER_BUDGET', 'ON_TRACK', 'OVER_BUDGET') DEFAULT 'ON_TRACK',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 6. Petty Cash Book
CREATE TABLE IF NOT EXISTS cash_book (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT,
  entry_date DATE NOT NULL,
  type ENUM('INFLOW', 'OUTFLOW') NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  recipient_payer VARCHAR(150) NOT NULL,
  voucher_no VARCHAR(50),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

-- 7. Safety & Quality Checklist
CREATE TABLE IF NOT EXISTS safety_inspections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  inspection_date DATE NOT NULL,
  inspector_name VARCHAR(100) NOT NULL,
  category ENUM('PPE_COMPLIANCE', 'SCAFFOLDING', 'ELECTRICAL_SAFETY', 'EXCAVATION', 'FIRE_SAFETY') NOT NULL,
  status ENUM('PASSED', 'MINOR_SNAG', 'CRITICAL_HAZARD') DEFAULT 'PASSED',
  findings TEXT,
  corrective_action TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 8. Documents & Compliance NOCs
CREATE TABLE IF NOT EXISTS documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT,
  doc_title VARCHAR(150) NOT NULL,
  doc_category VARCHAR(100) DEFAULT 'Permit/NOC',
  file_path VARCHAR(255),
  uploaded_by VARCHAR(100) DEFAULT 'Mohit Patidar',
  status ENUM('ACTIVE', 'PENDING_RENEWAL', 'EXPIRED') DEFAULT 'ACTIVE',
  expiry_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);
