const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount, rewardType } = req.body;

    const amt = Number(amount);

    if (!rewardType || !amt || amt <= 0) {
      return res.status(400).json({ message: 'Неверные параметры обмена' });
    }

    const userResult = await db.query(
      'SELECT id, username, email, eco_coins FROM users WHERE id = $1',
      [userId]
    );
    const user = userResult.rows[0];

    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    if (user.eco_coins < amt) {
      return res.status(400).json({ message: 'Недостаточно Ecocoin' });
    }

    await db.query('BEGIN');

    const updatedUserResult = await db.query(
      'UPDATE users SET eco_coins = eco_coins - $1 WHERE id = $2 RETURNING id, username, email, eco_coins',
      [amt, userId]
    );

    const exchangeResult = await db.query(
      'INSERT INTO exchanges (user_id, amount, reward_type) VALUES ($1, $2, $3) RETURNING *',
      [userId, amt, rewardType]
    );

    await db.query('COMMIT');

    res.status(201).json({
      message: 'Обмен успешно выполнен',
      user: updatedUserResult.rows[0],
      exchange: exchangeResult.rows[0]
    });
  } catch (err) {
    console.error('Exchange error', err);
    await db.query('ROLLBACK').catch(() => {});
    res.status(500).json({ message: 'Ошибка сервера при обмене монет' });
  }
});

router.get('/history', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await db.query(
      'SELECT * FROM exchanges WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Exchange history error', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;
