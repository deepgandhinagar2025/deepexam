const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { run, get } = require('../database/db');

function tokenFor(user) { return jwt.sign({ id: user.id, role: user.role, name: user.name }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '8h' }); }

async function register(req, res, next) {
  try {
    const { name, email, password, phone, address } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required.' });
    const hash = await bcrypt.hash(password, 10);
    const user = await run('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [name, email, hash, 'student']);
    await run('INSERT INTO students (user_id,phone,address) VALUES (?,?,?)', [user.lastID, phone || '', address || '']);
    res.status(201).json({ message: 'Registration successful.' });
  } catch (err) { next(err); }
}
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
    const user = await get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password.' });
    res.json({ token: tokenFor(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { next(err); }
}
module.exports = { register, login };
