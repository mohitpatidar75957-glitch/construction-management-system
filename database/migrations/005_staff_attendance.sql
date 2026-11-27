-- Migration 005: Staff Daily Attendance Register
USE construction_db;

CREATE TABLE IF NOT EXISTS staff_attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  staff_id INT NOT NULL,
  project_id INT,
  attendance_date DATE NOT NULL,
  status ENUM('PRESENT', 'ABSENT', 'HALF_DAY', 'ON_SITE_VISIT', 'LEAVE') DEFAULT 'PRESENT',
  check_in_time TIME,
  check_out_time TIME,
  marked_by VARCHAR(100) DEFAULT 'Super Admin (Mohit Patidar)',
  remarks VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_staff_day (staff_id, attendance_date),
  FOREIGN KEY (staff_id) REFERENCES site_staff(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

-- Seed initial attendance for today
INSERT INTO staff_attendance (staff_id, project_id, attendance_date, status, check_in_time, check_out_time, marked_by, remarks) VALUES
(1, 1, CURDATE(), 'PRESENT', '09:00:00', '18:30:00', 'Super Admin (Mohit Patidar)', 'Tower A slab inspection on site'),
(2, 2, CURDATE(), 'PRESENT', '09:15:00', '18:00:00', 'Super Admin (Mohit Patidar)', 'On site Arera Hills Bhopal'),
(3, 1, CURDATE(), 'ON_SITE_VISIT', '09:30:00', '19:00:00', 'Super Admin (Mohit Patidar)', 'Client review meeting with Skyline Infra'),
(4, 1, CURDATE(), 'PRESENT', '09:05:00', '18:00:00', 'Super Admin (Mohit Patidar)', 'HO Accounts office Indore'),
(5, 4, CURDATE(), 'PRESENT', '08:45:00', '17:30:00', 'Super Admin (Mohit Patidar)', 'Industrial Park Dewas civil execution'),
(6, 3, CURDATE(), 'PRESENT', '09:00:00', '18:00:00', 'Super Admin (Mohit Patidar)', 'Ujjain metro pier monitoring')
ON DUPLICATE KEY UPDATE status=VALUES(status);
