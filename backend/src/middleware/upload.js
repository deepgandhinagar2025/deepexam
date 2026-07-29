const multer = require('multer');
const path = require('path');

const allowed = ['.pdf', '.docx', '.xlsx', '.zip'];
const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`),
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => allowed.includes(path.extname(file.originalname).toLowerCase()) ? cb(null, true) : cb(new Error('Only pdf, docx, xlsx and zip files are allowed.')),
  limits: { fileSize: 10 * 1024 * 1024 },
});
module.exports = upload;
