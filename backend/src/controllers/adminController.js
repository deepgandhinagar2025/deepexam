const { run, all, get } = require('../database/db');

async function dashboard(req, res, next) {
  try {
    const students = await get('SELECT COUNT(*) AS count FROM students');
    const exams = await get('SELECT COUNT(*) AS count FROM exams');
    const results = await get('SELECT COUNT(*) AS count FROM results');
    res.json({ students: students.count, exams: exams.count, results: results.count });
  } catch (err) { next(err); }
}
async function createSubject(req, res, next) {
  try { if (!req.body.name) return res.status(400).json({ message: 'Subject name is required.' }); await run('INSERT INTO subjects (name,description) VALUES (?,?)', [req.body.name, req.body.description || '']); res.status(201).json({ message: 'Subject created.' }); } catch (err) { next(err); }
}
async function listSubjects(req, res, next) { try { res.json(await all('SELECT * FROM subjects ORDER BY id DESC')); } catch (err) { next(err); } }
async function createExam(req, res, next) {
  try {
    const { subjectId, title, durationMinutes, totalMarks, passMarks } = req.body;
    if (!subjectId || !title) return res.status(400).json({ message: 'Subject and title are required.' });
    const filePath = req.file ? req.file.path : null;
    await run('INSERT INTO exams (subject_id,title,duration_minutes,total_marks,pass_marks,practical_file_path) VALUES (?,?,?,?,?,?)', [subjectId, title, durationMinutes || 30, totalMarks || 100, passMarks || 35, filePath]);
    res.status(201).json({ message: 'Exam created.' });
  } catch (err) { next(err); }
}
async function addQuestion(req, res, next) {
  try {
    const { examId, type, questionText, marks, correctAnswer, options = [] } = req.body;
    if (!examId || !type || !questionText) return res.status(400).json({ message: 'Exam, type and question are required.' });
    const q = await run('INSERT INTO questions (exam_id,type,question_text,marks,correct_answer) VALUES (?,?,?,?,?)', [examId, type, questionText, marks || 1, correctAnswer || '']);
    if (type === 'mcq') for (const option of options) await run('INSERT INTO question_options (question_id,option_text,is_correct) VALUES (?,?,?)', [q.lastID, option.text, option.isCorrect ? 1 : 0]);
    res.status(201).json({ message: 'Question added.' });
  } catch (err) { next(err); }
}
async function listStudents(req, res, next) { try { res.json(await all(`SELECT students.id, users.name, users.email, students.phone, students.address FROM students JOIN users ON users.id=students.user_id ORDER BY students.id DESC`)); } catch (err) { next(err); } }
async function listResults(req, res, next) { try { res.json(await all(`SELECT results.*, users.name AS student_name, exams.title AS exam_title FROM results JOIN exam_attempts ON exam_attempts.id=results.attempt_id JOIN students ON students.id=exam_attempts.student_id JOIN users ON users.id=students.user_id JOIN exams ON exams.id=exam_attempts.exam_id ORDER BY results.id DESC`)); } catch (err) { next(err); } }
module.exports = { dashboard, createSubject, listSubjects, createExam, addQuestion, listStudents, listResults };
