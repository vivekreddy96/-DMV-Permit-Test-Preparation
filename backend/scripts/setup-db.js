/**
 * Run after schema.sql to seed categories, questions, and admin user.
 * Usage: node scripts/setup-db.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function setup() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  const schema = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
  await connection.query(schema);

  const [existing] = await connection.query(
    'SELECT COUNT(*) AS count FROM dmv_permit_test.categories'
  );

  if (existing[0].count === 0) {
    const seed = fs.readFileSync(path.join(__dirname, '..', 'database', 'seed.sql'), 'utf8');
    await connection.query(seed);
    console.log('Seeded categories and 30 sample questions.');
  } else {
    console.log('Database already has data, skipping seed.');
  }

  const adminHash = await bcrypt.hash('admin123', 10);
  await connection.query(
    `INSERT INTO users (username, email, password_hash, is_admin)
     VALUES ('admin', 'admin@dmvtest.local', ?, 1)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
    [adminHash]
  );

  console.log('Database setup complete.');
  console.log('Admin login: admin@dmvtest.local / admin123');
  await connection.end();
}

setup().catch((err) => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
