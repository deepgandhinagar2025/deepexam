const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Please login first.' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    next();
  } catch {
    return res.status(401).json({ message: 'Your session expired. Please login again.' });
  }
}
function requireRole(role) {
  return (req, res, next) => req.user.role === role ? next() : res.status(403).json({ message: 'Access denied.' });
}
module.exports = { requireAuth, requireRole };
