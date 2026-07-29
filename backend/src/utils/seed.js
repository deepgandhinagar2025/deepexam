const bcrypt = require('bcryptjs');
const { run, get } = require('../database/db');

async function seedAdmin() {
  const email = 'admin@deepexam.local';
  const existing = await get('SELECT id FROM users WHERE email = ?', [email]);
  if (!existing) {
    const password = await bcrypt.hash('admin123', 10);
    await run('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', ['DeepExam Admin', email, password, 'admin']);
  }
}
module.exports = { seedAdmin };
