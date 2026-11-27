-- Migration 004: Staff & Site Manager Payroll Schema
USE construction_db;

-- 1. Site Staff / Management Team Directory
CREATE TABLE IF NOT EXISTS site_staff (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  role ENUM('PROJECT_MANAGER', 'SITE_MANAGER', 'SITE_ENGINEER', 'ACCOUNTANT', 'SUPERVISOR', 'SAFETY_OFFICER', 'STORE_KEEPER') NOT NULL,
  project_id INT,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100),
  monthly_salary DECIMAL(12,2) NOT NULL DEFAULT 0,
  bank_account_no VARCHAR(50),
  ifsc_code VARCHAR(20),
  pan_no VARCHAR(20),
  joining_date DATE,
  status ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED') DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

-- 2. Staff Monthly Salary Disbursals / Slips
CREATE TABLE IF NOT EXISTS staff_payroll (
  id INT AUTO_INCREMENT PRIMARY KEY,
  staff_id INT NOT NULL,
  salary_month VARCHAR(20) NOT NULL, -- e.g. "Nov 2026"
  base_salary DECIMAL(12,2) NOT NULL,
  site_allowance DECIMAL(10,2) DEFAULT 0,
  overtime_bonus DECIMAL(10,2) DEFAULT 0,
  deductions DECIMAL(10,2) DEFAULT 0,
  net_payable DECIMAL(12,2) GENERATED ALWAYS AS (base_salary + site_allowance + overtime_bonus - deductions) STORED,
  payment_status ENUM('PAID', 'PENDING', 'PROCESSING') DEFAULT 'PENDING',
  payment_mode ENUM('BANK_TRANSFER', 'UPI', 'CHEQUE', 'CASH') DEFAULT 'BANK_TRANSFER',
  transaction_ref VARCHAR(100),
  disbursed_date DATE,
  notes VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (staff_id) REFERENCES site_staff(id) ON DELETE CASCADE
);

-- Seed Staff Data
INSERT INTO site_staff (id, name, role, project_id, phone, email, monthly_salary, bank_account_no, ifsc_code, pan_no, joining_date, status) VALUES
(1, 'Er. Ankit Sharma', 'SITE_MANAGER', 1, '+91 98260 11990', 'ankit.sharma@sitepilot.com', 65000.00, '501004128912', 'HDFC0001234', 'ABCPS1234A', '2024-01-15', 'ACTIVE'),
(2, 'Er. Neeraj Verma', 'SITE_MANAGER', 2, '+91 98260 22881', 'neeraj.verma@sitepilot.com', 60000.00, '912020011456', 'SBIN0000300', 'BCDEV5678B', '2024-03-01', 'ACTIVE'),
(3, 'Rajesh Chouhan', 'PROJECT_MANAGER', 1, '+91 98260 33772', 'rajesh.chouhan@sitepilot.com', 95000.00, '081202001923', 'ICIC0000101', 'CHOUH8811K', '2023-06-10', 'ACTIVE'),
(4, 'Sunil Patidar', 'ACCOUNTANT', 1, '+91 98260 44663', 'sunil.acc@sitepilot.com', 45000.00, '332101009112', 'BARB0INDORE', 'PATID3344P', '2024-05-20', 'ACTIVE'),
(5, 'Er. Sunil Chouhan', 'SITE_ENGINEER', 4, '+91 98260 55554', 'sunil.eng@sitepilot.com', 40000.00, '441029381209', 'KKBK0000721', 'SUNIL9900L', '2024-08-01', 'ACTIVE'),
(6, 'Er. Gopal Sharma', 'SUPERVISOR', 3, '+91 98260 66445', 'gopal.sup@sitepilot.com', 32000.00, '110200391283', 'PUNB0123400', 'GOPAL7722M', '2024-09-15', 'ACTIVE')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Seed Payroll Slips
INSERT INTO staff_payroll (id, staff_id, salary_month, base_salary, site_allowance, overtime_bonus, deductions, payment_status, payment_mode, transaction_ref, disbursed_date, notes) VALUES
(1, 1, 'Nov 2026', 65000.00, 5000.00, 2000.00, 1500.00, 'PAID', 'BANK_TRANSFER', 'HDFC-NEFT-99120', '2026-11-25', 'Monthly salary processed with site visit allowance'),
(2, 2, 'Nov 2026', 60000.00, 4000.00, 0.00, 1200.00, 'PAID', 'BANK_TRANSFER', 'SBI-RTGS-88310', '2026-11-25', 'Monthly salary processed'),
(3, 3, 'Nov 2026', 95000.00, 8000.00, 0.00, 2500.00, 'PAID', 'BANK_TRANSFER', 'ICICI-NEFT-77219', '2026-11-25', 'Senior management remuneration'),
(4, 4, 'Nov 2026', 45000.00, 2000.00, 1500.00, 1000.00, 'PENDING', 'BANK_TRANSFER', NULL, NULL, 'Awaiting approval by Owner'),
(5, 5, 'Nov 2026', 40000.00, 3000.00, 0.00, 800.00, 'PENDING', 'BANK_TRANSFER', NULL, NULL, 'Dewas site engineer salary verification pending')
ON DUPLICATE KEY UPDATE salary_month=VALUES(salary_month);
