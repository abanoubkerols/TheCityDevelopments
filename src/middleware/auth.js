const jwt = require('jsonwebtoken');
const env = require('../config/env');

function extractToken(req) {
  if (req.cookies && req.cookies.tc_token) {
    return req.cookies.tc_token;
  }
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'غير مصرح. يرجى تسجيل الدخول للوصول إلى لوحة التحكم.' });
  }
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.user = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجددًا.' });
  }
}

module.exports = { requireAuth, extractToken };
