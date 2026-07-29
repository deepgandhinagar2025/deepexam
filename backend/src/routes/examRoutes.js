const router = require('express').Router();
const upload = require('../middleware/upload');
const { requireAuth, requireRole } = require('../middleware/auth');
const { listExams, getExam, submitExam, uploadPractical } = require('../controllers/examController');
router.get('/', requireAuth, listExams);
router.get('/:id', requireAuth, getExam);
router.post('/submit', requireAuth, requireRole('student'), submitExam);
router.post('/practical', requireAuth, requireRole('student'), upload.single('file'), uploadPractical);
module.exports = router;
