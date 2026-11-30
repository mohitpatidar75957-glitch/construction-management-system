const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/../.env' });

async function separateClientsTable() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'mohit1234',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'construction_db'
  });

  console.log('Connected to MySQL. Setting up completely independent client_portal table...');

  // 1. Drop old client_portal_units if exists, and create new standalone client_portal table
  await conn.query('DROP TABLE IF EXISTS client_portal_units;');
  await conn.query('DROP TABLE IF EXISTS client_portal;');

  await conn.query(`
    CREATE TABLE client_portal (
      id INT AUTO_INCREMENT PRIMARY KEY,
      client_name VARCHAR(150) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL DEFAULT 'Codervu',
      phone VARCHAR(30) NULL,
      project_id INT NULL,
      project_name VARCHAR(150) NOT NULL,
      building_tower VARCHAR(100) NULL,
      unit_number VARCHAR(60) NOT NULL,
      unit_type VARCHAR(120) NULL,
      booking_date DATE NULL,
      agreement_value DECIMAL(15,2) NOT NULL DEFAULT 0.00,
      paid_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
      due_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
      next_milestone VARCHAR(255) NULL,
      current_stage VARCHAR(150) NULL,
      overall_progress INT NOT NULL DEFAULT 0,
      possession_status ENUM('UNDER_CONSTRUCTION', 'READY_FOR_FITOUT', 'HANDED_OVER') DEFAULT 'UNDER_CONSTRUCTION',
      demand_letters JSON NULL,
      site_photos JSON NULL,
      status ENUM('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_client_email (email),
      INDEX idx_client_project (project_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);
  console.log('✔ Independent client_portal table created successfully.');

  // 2. Remove CLIENT from users table so system users and client portal don't mix!
  await conn.query("DELETE FROM users WHERE role = 'CLIENT' OR email = 'client@sitepilot.in';");
  console.log('✔ Cleaned users table: System staff/personnel are now completely isolated from clients.');

  // 3. Seed standalone clients into client_portal table
  const initialClients = [
    {
      client_name: 'Ananya Singhania',
      email: 'client@sitepilot.in',
      password: 'Codervu',
      phone: '+91 98260 66778',
      project_id: 1,
      project_name: 'Skyline Commercial Hub',
      building_tower: 'Tower A',
      unit_number: 'Unit 402',
      unit_type: '3 BHK Executive Corporate Suite (1,850 Sqft)',
      booking_date: '2025-02-15',
      agreement_value: 12500000.00,
      paid_amount: 8500000.00,
      due_amount: 4000000.00,
      next_milestone: 'On Completion of 5th Floor Slab (Due in 25 Days)',
      current_stage: 'Tower A RCC Casting',
      overall_progress: 75,
      possession_status: 'UNDER_CONSTRUCTION',
      demand_letters: JSON.stringify([
        { letterNo: 'DL-2026-004', milestone: '4th Floor Slab Casting', amount: 2500000, date: '2026-01-10', status: 'PAID' },
        { letterNo: 'DL-2026-005', milestone: '5th Floor Slab Casting', amount: 1500000, date: '2026-03-20', status: 'PENDING' }
      ]),
      site_photos: JSON.stringify([
        { title: 'Tower A 4th Floor Slab Cast', date: '2026-01-28', url: '/uploads/sample_slab.jpg' },
        { title: 'Electrical Conduits & Plumbing Laying', date: '2026-02-15', url: '/uploads/sample_conduit.jpg' }
      ]),
      status: 'ACTIVE'
    },
    {
      client_name: 'Dr. Priya Sharma',
      email: 'priya.sharma@gmail.com',
      password: 'Codervu',
      phone: '+91 98260 88990',
      project_id: 2,
      project_name: 'Grand Horizon Enclave',
      building_tower: 'Tower B',
      unit_number: 'Unit 1204',
      unit_type: '4 BHK Luxury Penthouse (2,600 Sqft)',
      booking_date: '2025-08-10',
      agreement_value: 21000000.00,
      paid_amount: 14700000.00,
      due_amount: 6300000.00,
      next_milestone: 'On Brickwork Completion',
      current_stage: 'Superstructure Complete',
      overall_progress: 85,
      possession_status: 'UNDER_CONSTRUCTION',
      demand_letters: JSON.stringify([
        { letterNo: 'DL-2025-012', milestone: 'Superstructure Completion', amount: 3500000, date: '2025-11-15', status: 'PAID' }
      ]),
      site_photos: JSON.stringify([
        { title: 'Exterior Facade & Balcony Glass Work', date: '2026-02-10', url: '/uploads/sample_facade.jpg' }
      ]),
      status: 'ACTIVE'
    },
    {
      client_name: 'Anand Mehta',
      email: 'anand.mehta@infra.com',
      password: 'Codervu',
      phone: '+91 98260 99112',
      project_id: 1,
      project_name: 'Skyline Commercial Hub',
      building_tower: 'Tower A',
      unit_number: 'Unit 501',
      unit_type: '2 BHK Corporate Office Suite (1,250 Sqft)',
      booking_date: '2025-04-12',
      agreement_value: 8500000.00,
      paid_amount: 6000000.00,
      due_amount: 2500000.00,
      next_milestone: 'On Internal Plaster & Flooring',
      current_stage: '5th Floor Brickwork',
      overall_progress: 68,
      possession_status: 'UNDER_CONSTRUCTION',
      demand_letters: JSON.stringify([
        { letterNo: 'DL-2026-008', milestone: '3rd Floor Slab Casting', amount: 2000000, date: '2025-12-05', status: 'PAID' }
      ]),
      site_photos: JSON.stringify([
        { title: '5th Floor Brick Masonry & Lintel Level', date: '2026-02-20', url: '/uploads/sample_brickwork.jpg' }
      ]),
      status: 'ACTIVE'
    }
  ];

  for (const c of initialClients) {
    await conn.query(`
      INSERT INTO client_portal 
      (client_name, email, password, phone, project_id, project_name, building_tower, unit_number, unit_type, booking_date, agreement_value, paid_amount, due_amount, next_milestone, current_stage, overall_progress, possession_status, demand_letters, site_photos, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      c.client_name, c.email, c.password, c.phone, c.project_id, c.project_name, c.building_tower, c.unit_number, c.unit_type,
      c.booking_date, c.agreement_value, c.paid_amount, c.due_amount, c.next_milestone, c.current_stage, c.overall_progress,
      c.possession_status, c.demand_letters, c.site_photos, c.status
    ]);
  }
  console.log('✔ Seeded 3 clients into dedicated client_portal table.');

  await conn.end();
  console.log('✔ Clients separation migration done!');
}

separateClientsTable().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
