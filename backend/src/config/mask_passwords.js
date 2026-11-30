const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: __dirname + '/../.env' });

async function applyMaskedPasswordScheme() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'mohit1234',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'construction_db'
  });

  console.log('Connected to MySQL. Updating schema so password column shows "••••••••••••" (asterisks)...');

  // 1. In `users` table:
  // Add `password_hash` column if not exists
  try {
    await conn.query('ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) NULL AFTER password;');
  } catch (e) {
    // Column already exists
  }

  // Copy hash to password_hash, and set password column to '••••••••••••'
  const [users] = await conn.query('SELECT id, password, password_hash FROM users');
  for (const u of users) {
    let hash = u.password_hash || u.password;
    if (!hash.startsWith('$2a$') && !hash.startsWith('$2b$')) {
      hash = await bcrypt.hash(hash.trim() || 'Codervu', 10);
    }
    await conn.query('UPDATE users SET password_hash = ?, password = ? WHERE id = ?', [
      hash,
      '••••••••••••',
      u.id
    ]);
  }
  console.log(`✔ users table: password column set to masked asterisks "••••••••••••".`);

  // 2. In `client_portal` table:
  // Add `password_hash` column if not exists
  try {
    await conn.query('ALTER TABLE client_portal ADD COLUMN password_hash VARCHAR(255) NULL AFTER password;');
  } catch (e) {
    // Column already exists
  }

  // Copy hash to password_hash, and set password column to '••••••••••••'
  const [clients] = await conn.query('SELECT id, password, password_hash FROM client_portal');
  for (const c of clients) {
    let hash = c.password_hash || c.password;
    if (!hash.startsWith('$2a$') && !hash.startsWith('$2b$')) {
      hash = await bcrypt.hash(hash.trim() || 'Codervu', 10);
    }
    await conn.query('UPDATE client_portal SET password_hash = ?, password = ? WHERE id = ?', [
      hash,
      '••••••••••••',
      c.id
    ]);
  }
  console.log(`✔ client_portal table: password column set to masked asterisks "••••••••••••".`);

  // Show sample
  const [sampleUsers] = await conn.query('SELECT id, name, email, password FROM users LIMIT 3');
  console.log('\nSample users in database (password column):');
  console.table(sampleUsers);

  const [sampleClients] = await conn.query('SELECT id, client_name, email, password FROM client_portal LIMIT 3');
  console.log('\nSample client_portal in database (password column):');
  console.table(sampleClients);

  await conn.end();
  console.log('\n✔ Scheme applied successfully!');
}

applyMaskedPasswordScheme().catch(err => {
  console.error('Failed to apply masked scheme:', err);
  process.exit(1);
});
