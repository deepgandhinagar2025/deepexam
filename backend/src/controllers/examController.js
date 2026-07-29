const { run, get, all } = require('../database/db');

async function listExams(req, res, next) { try { res.json(await all(`SELECT exams.*, subjects.name AS subject_name FROM exams JOIN subjects ON subjects.id=exams.subject_id WHERE is_active=1`)); } catch (err) { next(err); } }
async function getExam(req, res, next) {
  try {
    const exam = await get('SELECT * FROM exams WHERE id=?', [req.params.id]);
    if (!exam) return res.status(404).json({ message: 'Exam not found.' });
    const questions = await all('SELECT * FROM questions WHERE exam_id=?', [exam.id]);
    for (const q of questions) q.options = q.type === 'mcq' ? await all('SELECT id, option_text FROM question_options WHERE question_id=?', [q.id]) : [];
    res.json({ ...exam, questions });
  } catch (err) { next(err); }
}
async function submitExam(req, res, next) {
  try {
    const { examId, answers = [] } = req.body;
    if (!examId) return res.status(400).json({ message: 'Exam is required.' });
    const student = await get('SELECT id FROM students WHERE user_id=?', [req.user.id]);
    if (!student) return res.status(403).json({ message: 'Student profile not found.' });
    const attempt = await run('INSERT INTO exam_attempts (exam_id,student_id,status,submitted_at) VALUES (?,?,?,CURRENT_TIMESTAMP)', [examId, student.id, 'submitted']);
    let theoryMarks = 0;
    for (const answer of answers) {
      const question = await get('SELECT * FROM questions WHERE id=? AND exam_id=?', [answer.questionId, examId]);
      if (!question) continue;
      let marks = 0;
      if (question.type === 'mcq' && answer.selectedOptionId) {
        const option = await get('SELECT is_correct FROM question_options WHERE id=? AND question_id=?', [answer.selectedOptionId, question.id]);
        marks = option && option.is_correct ? question.marks : 0;
      }
      theoryMarks += marks;
      await run('INSERT INTO student_answers (attempt_id,question_id,answer_text,selected_option_id,marks_awarded) VALUES (?,?,?,?,?)', [attempt.lastID, question.id, answer.answerText || '', answer.selectedOptionId || null, marks]);
    }
    const exam = await get('SELECT total_marks, pass_marks FROM exams WHERE id=?', [examId]);
    const percentage = exam.total_marks ? (theoryMarks / exam.total_marks) * 100 : 0;
    const status = theoryMarks >= exam.pass_marks ? 'Pass' : 'Fail';
    await run('INSERT INTO results (attempt_id,theory_marks,practical_marks,total_marks,percentage,status) VALUES (?,?,?,?,?,?)', [attempt.lastID, theoryMarks, 0, theoryMarks, percentage, status]);
    res.status(201).json({ attemptId: attempt.lastID, theoryMarks, practicalMarks: 0, totalMarks: theoryMarks, percentage, status });
  } catch (err) { next(err); }
}
async function uploadPractical(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please upload a valid file.' });
    await run('INSERT INTO practical_files (attempt_id,file_path,original_name) VALUES (?,?,?)', [req.body.attemptId, req.file.path, req.file.originalname]);
    res.status(201).json({ message: 'File uploaded successfully.', path: req.file.path });
  } catch (err) { next(err); }
}
module.exports = { listExams, getExam, submitExam, uploadPractical };
