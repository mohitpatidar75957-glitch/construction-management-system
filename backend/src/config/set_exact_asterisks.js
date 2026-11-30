const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: __dirname + '/../.env' });

async function setExactLengthAsterisks() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'mohit1234',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'construction_db'
  });

  console.log('Connected to MySQL. Updating password column to match exact character length with asterisks (*)...');

  // Exact passwords for demo personnel & clients:
  // 'Codervu' -> 7 characters -> '*******' (or '•••••••')
  // We can use standard '*' character or '•'
  const defaultPass = 'Codervu'; // 7 characters
  const exactAsterisks = '*'.repeat(defaultPass.length); // '*******'

  // 1. Update users table
  const [users] = await conn.query('SELECT id, name, email FROM users');
  for (const u of users) {
    // Password 'Codervu' has length 7, so exactly 7 asterisks '*******'
    await conn.query('UPDATE users SET password = ? WHERE id = ?', [exactAsterisks, u.id]);
  }
  console.log(`✔ users table: updated ${users.length} users with exact length ${defaultPass.length} asterisks ("${exactAsterisks}")`);

  // 2. Update client_portal table
  const [clients] = await conn.query('SELECT id, client_name, email FROM client_portal');
  for (const c of clients) {
    await conn.query('UPDATE client_portal SET password = ? WHERE id = ?', [exactAsterisks, c.id]);
  }
  console.log(`✔ client_portal table: updated ${clients.length} clients with exact length ${defaultPass.length} asterisks ("${exactAsterisks}")`);

  // Show sample output
  const [sampleUsers] = await conn.query('SELECT id, name, email, password FROM users LIMIT 3');
  console.log('\nSample users:');
  console.table(sampleUsers);

  const [sampleClients] = await conn.query('SELECT id, client_name, email, password FROM client_portal LIMIT 3');
  console.log('\nSample client_portal:');
  console.table(sampleClients);

  await conn.end();
  console.log('\n✔ Exact length asterisks applied successfully!');
}

setExactLengthAsterisks().catch(err => {
  console.error('Failed to update asterisks:', err);
  process.exit(1);
});
