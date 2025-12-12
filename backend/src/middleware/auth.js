const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');

module.exports = function auth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // "Bearer xxx"

  if (!token) {
    return res.status(401).json({ message: 'Токен не передан' });
  }

  jwt.verify(token, jwtSecret, (err, payload) => {
    if (err) {
      return res.status(403).json({ message: 'Неверный токен' });
    }
    req.user = { id: payload.id };
    next();
  });
};
