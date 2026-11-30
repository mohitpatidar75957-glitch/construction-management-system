const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/../.env' });

async function migrateUsersAndClientPortal() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'mohit1234',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'construction_db'
  });

  console.log('Connected to MySQL. Creating users and client_portal_units tables...');

  // 1. Create users table
  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL DEFAULT 'SUPERVISOR',
      role_title VARCHAR(100) NULL,
      role_badge VARCHAR(50) NULL,
      site VARCHAR(150) NULL DEFAULT 'Skyline Commercial Hub',
      avatar VARCHAR(10) NULL DEFAULT 'U',
      phone VARCHAR(30) NULL,
      department VARCHAR(100) NULL,
      emp_id VARCHAR(50) NULL,
      status ENUM('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
      custom_permissions JSON NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_user_email (email),
      INDEX idx_user_role (role)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);
  console.log('✔ users table verified/created.');

  // 2. Create client_portal_units table
  await conn.query(`
    CREATE TABLE IF NOT EXISTS client_portal_units (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NULL,
      project_id INT NULL,
      buyer_name VARCHAR(150) NOT NULL,
      project_name VARCHAR(150) NOT NULL,
      tower_block VARCHAR(60) NULL,
      unit_number VARCHAR(60) NOT NULL,
      unit_type VARCHAR(100) NULL,
      booked_date DATE NULL,
      agreement_value DECIMAL(15,2) NOT NULL DEFAULT 0.00,
      paid_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
      due_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
      next_milestone VARCHAR(255) NULL,
      current_stage VARCHAR(150) NULL,
      overall_progress INT NOT NULL DEFAULT 0,
      possession_date DATE NULL,
      possession_status ENUM('UNDER_CONSTRUCTION', 'READY_FOR_FITOUT', 'HANDED_OVER') DEFAULT 'UNDER_CONSTRUCTION',
      demand_letters JSON NULL,
      site_photos JSON NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_client_user (user_id),
      INDEX idx_client_project (project_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);
  console.log('✔ client_portal_units table verified/created.');

  // 3. Seed default system users if table is empty
  const [existingUsers] = await conn.query('SELECT COUNT(*) as count FROM users');
  if (existingUsers[0].count === 0) {
    console.log('Seeding initial personnel users into database...');
    
    const initialUsers = [
      {
        name: 'Mohit Patidar',
        email: 'admin@sitepilot.in',
        password: 'Codervu',
        role: 'SUPER_ADMIN',
        role_title: 'Super Admin / Director',
        role_badge: 'Super Admin',
        site: 'All Sites (Headquarters)',
        avatar: 'MP',
        phone: '+91 98260 11223',
        department: 'Executive Management',
        emp_id: 'SP-EXEC-001',
        status: 'ACTIVE',
        custom_permissions: JSON.stringify([
          'overview', 'projects', 'accounts', 'staff_payroll', 'labour', 'materials', 'reports', 
          'equipment', 'purchase_orders', 'vendors', 'tasks_gantt', 'boq_estimates', 
          'approvals', 'documents', 'cashbook', 'safety_quality', 'customer_portal', 
          'notifications', 'audit_backup', 'settings'
        ])
      },
      {
        name: 'Er. Rajesh Verma',
        email: 'pm@sitepilot.in',
        password: 'Codervu',
        role: 'MANAGER',
        role_title: 'Project Manager (PM)',
        role_badge: 'Project Manager',
        site: 'Skyline Commercial Hub',
        avatar: 'RV',
        phone: '+91 98260 22334',
        department: 'Civil Engineering',
        emp_id: 'SP-ENG-014',
        status: 'ACTIVE',
        custom_permissions: JSON.stringify([
          'overview', 'projects', 'staff_payroll', 'tasks_gantt', 'materials', 'equipment', 
          'reports', 'purchase_orders', 'boq_estimates', 'approvals', 
          'documents', 'safety_quality', 'notifications', 'settings'
        ])
      },
      {
        name: 'Suresh Patel',
        email: 'supervisor@sitepilot.in',
        password: 'Codervu',
        role: 'SUPERVISOR',
        role_title: 'Site Supervisor / Incharge',
        role_badge: 'Site Supervisor',
        site: 'Grand Horizon Enclave',
        avatar: 'SP',
        phone: '+91 98260 33445',
        department: 'Field Operations',
        emp_id: 'SP-SITE-042',
        status: 'ACTIVE',
        custom_permissions: JSON.stringify([
          'overview', 'staff_payroll', 'labour', 'reports', 'materials', 'equipment', 
          'safety_quality', 'documents', 'notifications', 'settings'
        ])
      },
      {
        name: 'Vikas Gupta',
        email: 'accounts@sitepilot.in',
        password: 'Codervu',
        role: 'ACCOUNTANT',
        role_title: 'Accounts & Billing Officer',
        role_badge: 'Accounts & Billing',
        site: 'Central Finance Division',
        avatar: 'VG',
        phone: '+91 98260 44556',
        department: 'Finance & Compliance',
        emp_id: 'SP-FIN-009',
        status: 'ACTIVE',
        custom_permissions: JSON.stringify([
          'overview', 'accounts', 'staff_payroll', 'purchase_orders', 'vendors', 
          'cashbook', 'reports', 'documents', 'notifications', 'settings'
        ])
      },
      {
        name: 'Dinesh Kushwah',
        email: 'store@sitepilot.in',
        password: 'Codervu',
        role: 'STORE_KEEPER',
        role_title: 'Store & Material Incharge',
        role_badge: 'Store Incharge',
        site: 'Central Logistics Depot',
        avatar: 'DK',
        phone: '+91 98260 55667',
        department: 'Supply Chain & Inventory',
        emp_id: 'SP-STR-019',
        status: 'ACTIVE',
        custom_permissions: JSON.stringify([
          'overview', 'materials', 'equipment', 'purchase_orders', 'vendors', 
          'reports', 'documents', 'notifications', 'settings'
        ])
      },
      {
        name: 'Ananya Singhania',
        email: 'client@sitepilot.in',
        password: 'Codervu',
        role: 'CLIENT',
        role_title: 'Client / Investor Representative',
        role_badge: 'Client Portal',
        site: 'Skyline Towers (Unit 402)',
        avatar: 'AS',
        phone: '+91 98260 66778',
        department: 'Clientele Services',
        emp_id: 'SP-CLT-003',
        status: 'ACTIVE',
        custom_permissions: JSON.stringify([
          'customer_portal', 'documents', 'notifications', 'settings'
        ])
      },
      {
        name: 'Devendra Yadav',
        email: 'contractor@sitepilot.in',
        password: 'Codervu',
        role: 'CONTRACTOR',
        role_title: 'Subcontractor / Labour Agency Partner',
        role_badge: 'Subcontractor',
        site: 'Skyline Commercial Hub',
        avatar: 'DY',
        phone: '+91 98260 77889',
        department: 'Contractor Operations',
        emp_id: 'SP-SUB-005',
        status: 'ACTIVE',
        custom_permissions: JSON.stringify([
          'overview', 'labour', 'reports', 'safety_quality', 'documents', 'settings'
        ])
      }
    ];

    for (const u of initialUsers) {
      await conn.query(`
        INSERT INTO users (name, email, password, role, role_title, role_badge, site, avatar, phone, department, emp_id, status, custom_permissions)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        u.name, u.email, u.password, u.role, u.role_title, u.role_badge, u.site, u.avatar, u.phone, u.department, u.emp_id, u.status, u.custom_permissions
      ]);
    }
    console.log('✔ Seeded 7 users into database successfully.');
  }

  // 4. Seed initial client buyer units linked to client user
  const [existingUnits] = await conn.query('SELECT COUNT(*) as count FROM client_portal_units');
  if (existingUnits[0].count === 0) {
    console.log('Seeding initial client portal units...');
    
    // Find Ananya Singhania user ID if available
    const [clientUser] = await conn.query("SELECT id FROM users WHERE email = 'client@sitepilot.in' LIMIT 1");
    const clientUserId = clientUser[0]?.id || null;

    const initialUnits = [
      {
        user_id: clientUserId,
        project_id: 1,
        buyer_name: 'Ananya Singhania',
        project_name: 'Skyline Commercial Hub',
        tower_block: 'Tower A',
        unit_number: 'Unit 402',
        unit_type: '3 BHK Executive Corporate Suite (1,850 Sqft)',
        booked_date: '2025-02-15',
        agreement_value: 12500000.00,
        paid_amount: 8500000.00,
        due_amount: 4000000.00,
        next_milestone: 'On Completion of 5th Floor Slab (Due in 25 Days)',
        current_stage: 'Tower A RCC Casting',
        overall_progress: 75,
        possession_date: '2026-12-30',
        possession_status: 'UNDER_CONSTRUCTION',
        demand_letters: JSON.stringify([
          { letterNo: 'DL-2026-004', milestone: '4th Floor Slab Casting', amount: 2500000, date: '2026-01-10', status: 'PAID' },
          { letterNo: 'DL-2026-005', milestone: '5th Floor Slab Casting', amount: 1500000, date: '2026-03-20', status: 'PENDING' }
        ]),
        site_photos: JSON.stringify([
          { title: 'Tower A 4th Floor Slab Cast', date: '2026-01-28', url: '/uploads/sample_slab.jpg' },
          { title: 'Electrical Conduits & Plumbing Laying', date: '2026-02-15', url: '/uploads/sample_conduit.jpg' }
        ])
      },
      {
        user_id: null,
        project_id: 2,
        buyer_name: 'Dr. Priya Sharma',
        project_name: 'Grand Horizon Enclave',
        tower_block: 'Tower B',
        unit_number: 'Unit 1204',
        unit_type: '4 BHK Luxury Penthouse (2,600 Sqft)',
        booked_date: '2025-08-10',
        agreement_value: 21000000.00,
        paid_amount: 14700000.00,
        due_amount: 6300000.00,
        next_milestone: 'On Brickwork Completion',
        current_stage: 'Superstructure Complete',
        overall_progress: 85,
        possession_date: '2027-04-15',
        possession_status: 'UNDER_CONSTRUCTION',
        demand_letters: JSON.stringify([
          { letterNo: 'DL-2025-012', milestone: 'Superstructure Completion', amount: 3500000, date: '2025-11-15', status: 'PAID' }
        ]),
        site_photos: JSON.stringify([
          { title: 'Exterior Facade & Balcony Glass Work', date: '2026-02-10', url: '/uploads/sample_facade.jpg' }
        ])
      }
    ];

    for (const b of initialUnits) {
      await conn.query(`
        INSERT INTO client_portal_units 
        (user_id, project_id, buyer_name, project_name, tower_block, unit_number, unit_type, booked_date, agreement_value, paid_amount, due_amount, next_milestone, current_stage, overall_progress, possession_date, possession_status, demand_letters, site_photos)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        b.user_id, b.project_id, b.buyer_name, b.project_name, b.tower_block, b.unit_number, b.unit_type, b.booked_date,
        b.agreement_value, b.paid_amount, b.due_amount, b.next_milestone, b.current_stage, b.overall_progress,
        b.possession_date, b.possession_status, b.demand_letters, b.site_photos
      ]);
    }
    console.log('✔ Seeded 2 client portal units successfully.');
  }

  await conn.end();
  console.log('✔ Migration and seeding completed successfully!');
}

migrateUsersAndClientPortal().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
