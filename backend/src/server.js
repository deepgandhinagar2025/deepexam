const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
require('./database/db');
const { seedAdmin } = require('./utils/seed');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/exams', require('./routes/examRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.get('/api/health', (req, res) => res.json({ message: 'DeepExam API is running.' }));
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ message: err.message || 'Server error.' }); });

const port = process.env.PORT || 5000;
seedAdmin().then(() => app.listen(port, () => console.log(`DeepExam API running on ${port}`)));
