// backend/src/routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { jwtSecret } = require('../config');
const auth = require('../middleware/auth');

const router = express.Router();

// 🟦 ХЕЛПЕР ПРИВЕДЕНИЯ ПОЛЬЗОВАТЕЛЯ К АККУРАТНОМУ ВИДУ
function mapUserRow(row) {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    eco_coins: row.eco_coins,
    created_at: row.created_at
  };
}

/* ============================================================
   🔹 РЕГИСТРАЦИЯ ПОЛЬЗОВАТЕЛЯ
============================================================== */
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Введите имя, email и пароль" });
    }

    // Проверяем email
    const existing = await db.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "Пользователь с таким email уже существует" });
    }

    const hash = await bcrypt.hash(password, 10);

    const result = await db.query(
      "INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING *",
      [username, email, hash]
    );

    const user = mapUserRow(result.rows[0]);

    const token = jwt.sign({ id: user.id }, jwtSecret, { expiresIn: "7d" });

    res.json({ token, user });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Ошибка сервера при регистрации" });
  }
});

/* ============================================================
   🔹 ВХОД В АККАУНТ
============================================================== */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Введите email и пароль" });
    }

    const result = await db.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "Неверный email или пароль" });
    }

    const userRow = result.rows[0];

    const isMatch = await bcrypt.compare(password, userRow.password_hash);

    if (!isMatch) {
      return res.status(400).json({ message: "Неверный email или пароль" });
    }

    const user = mapUserRow(userRow);
    const token = jwt.sign({ id: user.id }, jwtSecret, { expiresIn: "7d" });

    res.json({ token, user });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Ошибка сервера при входе' });
  }
});

/* ============================================================
   🔹 ДАННЫЕ ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ
============================================================== */
router.get('/me', auth, async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM users WHERE id = $1",
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Пользователь не найден" });
    }

    res.json({ user: mapUserRow(result.rows[0]) });

  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

/* ============================================================
   🔹 СМЕНА ПАРОЛЯ (Полностью рабочая)
============================================================== */
// ============== СМЕНА ПАРОЛЯ =================
// ============== СМЕНА ПАРОЛЯ =================
router.post("/change-password", auth, async (req, res) => {
  try {
    // поддержка двух форматов
    const oldPass = req.body.old_password || req.body.oldPassword;
    const newPass = req.body.new_password || req.body.newPassword;

    if (!oldPass || !newPass) {
      return res.status(400).json({ message: "Введите старый и новый пароль" });
    }

    // получаем пользователя из базы
    const result = await db.query(
      "SELECT * FROM users WHERE id = $1",
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Пользователь не найден" });
    }

    const user = result.rows[0];

    // проверяем старый пароль
    const isMatch = await bcrypt.compare(oldPass, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: "Старый пароль указан неверно" });
    }

    // хэшируем новый
    const newHash = await bcrypt.hash(newPass, 10);

    // обновляем в базе
    await db.query(
      "UPDATE users SET password_hash = $1 WHERE id = $2",
      [newHash, req.user.id]
    );

    res.json({ message: "Пароль успешно изменён" });
  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).json({ message: "Ошибка сервера" });
  }
});


module.exports = router;
