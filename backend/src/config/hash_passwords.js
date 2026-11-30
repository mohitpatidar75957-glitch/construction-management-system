const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: __dirname + '/../.env' });

async function hashAllPasswords() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'mohit1234',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'construction_db'
  });

  console.log('Connected to MySQL. Hashing passwords with bcrypt (10 rounds)...');

  // 1. Hash users passwords
  const [users] = await conn.query('SELECT id, password FROM users');
  for (const u of users) {
    if (!u.password.startsWith('$2a$') && !u.password.startsWith('$2b$')) {
      const hashed = await bcrypt.hash(u.password.trim(), 10);
      await conn.query('UPDATE users SET password = ? WHERE id = ?', [hashed, u.id]);
    }
  }
  console.log(`✔ Hashed passwords for ${users.length} users in users table.`);

  // 2. Hash client_portal passwords
  const [clients] = await conn.query('SELECT id, password FROM client_portal');
  for (const c of clients) {
    if (!c.password.startsWith('$2a$') && !c.password.startsWith('$2b$')) {
      const hashed = await bcrypt.hash(c.password.trim(), 10);
      await conn.query('UPDATE client_portal SET password = ? WHERE id = ?', [hashed, c.id]);
    }
  }
  console.log(`✔ Hashed passwords for ${clients.length} clients in client_portal table.`);

  // Show sample
  const [sampleUsers] = await conn.query('SELECT id, name, email, password FROM users LIMIT 3');
  console.log('\nSample users in database with hashed passwords:');
  console.table(sampleUsers);

  const [sampleClients] = await conn.query('SELECT id, client_name, email, password FROM client_portal LIMIT 2');
  console.log('\nSample clients in database with hashed passwords:');
  console.table(sampleClients);

  await conn.end();
  console.log('\n✔ All passwords in database are now strongly encrypted/hashed!');
}

hashAllPasswords().catch(err => {
  console.error('Failed to hash passwords:', err);
  process.exit(1);
});
