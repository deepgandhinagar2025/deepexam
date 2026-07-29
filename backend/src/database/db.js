const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const dbFile = process.env.DB_FILE || path.join(__dirname, 'deepexam.sqlite');
const db = new sqlite3.Database(dbFile);

db.serialize(() => {
  db.run('PRAGMA foreign_keys = ON');
  db.run(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('admin','student')), created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
  db.run(`CREATE TABLE IF NOT EXISTS students (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL UNIQUE, phone TEXT, address TEXT, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE)`);
  db.run(`CREATE TABLE IF NOT EXISTS subjects (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, description TEXT)`);
  db.run(`CREATE TABLE IF NOT EXISTS exams (id INTEGER PRIMARY KEY AUTOINCREMENT, subject_id INTEGER NOT NULL, title TEXT NOT NULL, duration_minutes INTEGER DEFAULT 30, total_marks INTEGER DEFAULT 100, pass_marks INTEGER DEFAULT 35, is_active INTEGER DEFAULT 1, practical_file_path TEXT, FOREIGN KEY(subject_id) REFERENCES subjects(id))`);
  db.run(`CREATE TABLE IF NOT EXISTS questions (id INTEGER PRIMARY KEY AUTOINCREMENT, exam_id INTEGER NOT NULL, type TEXT NOT NULL CHECK(type IN ('mcq','subjective')), question_text TEXT NOT NULL, marks INTEGER DEFAULT 1, correct_answer TEXT, FOREIGN KEY(exam_id) REFERENCES exams(id) ON DELETE CASCADE)`);
  db.run(`CREATE TABLE IF NOT EXISTS question_options (id INTEGER PRIMARY KEY AUTOINCREMENT, question_id INTEGER NOT NULL, option_text TEXT NOT NULL, is_correct INTEGER DEFAULT 0, FOREIGN KEY(question_id) REFERENCES questions(id) ON DELETE CASCADE)`);
  db.run(`CREATE TABLE IF NOT EXISTS exam_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, exam_id INTEGER NOT NULL, student_id INTEGER NOT NULL, started_at TEXT DEFAULT CURRENT_TIMESTAMP, submitted_at TEXT, status TEXT DEFAULT 'started', FOREIGN KEY(exam_id) REFERENCES exams(id), FOREIGN KEY(student_id) REFERENCES students(id))`);
  db.run(`CREATE TABLE IF NOT EXISTS student_answers (id INTEGER PRIMARY KEY AUTOINCREMENT, attempt_id INTEGER NOT NULL, question_id INTEGER NOT NULL, answer_text TEXT, selected_option_id INTEGER, marks_awarded INTEGER DEFAULT 0, FOREIGN KEY(attempt_id) REFERENCES exam_attempts(id) ON DELETE CASCADE, FOREIGN KEY(question_id) REFERENCES questions(id), FOREIGN KEY(selected_option_id) REFERENCES question_options(id))`);
  db.run(`CREATE TABLE IF NOT EXISTS practical_files (id INTEGER PRIMARY KEY AUTOINCREMENT, attempt_id INTEGER NOT NULL, file_path TEXT NOT NULL, original_name TEXT NOT NULL, uploaded_at TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(attempt_id) REFERENCES exam_attempts(id) ON DELETE CASCADE)`);
  db.run(`CREATE TABLE IF NOT EXISTS results (id INTEGER PRIMARY KEY AUTOINCREMENT, attempt_id INTEGER NOT NULL UNIQUE, theory_marks INTEGER DEFAULT 0, practical_marks INTEGER DEFAULT 0, total_marks INTEGER DEFAULT 0, percentage REAL DEFAULT 0, status TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(attempt_id) REFERENCES exam_attempts(id) ON DELETE CASCADE)`);
});

function run(sql, params = []) { return new Promise((resolve, reject) => db.run(sql, params, function (err) { err ? reject(err) : resolve(this); })); }
function get(sql, params = []) { return new Promise((resolve, reject) => db.get(sql, params, (err, row) => err ? reject(err) : resolve(row))); }
function all(sql, params = []) { return new Promise((resolve, reject) => db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows))); }

module.exports = { db, run, get, all };
