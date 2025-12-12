const express = require('express');
const db = require('../db');

const router = express.Router();

// Простая статистика сообщества
router.get('/community', async (req, res) => {
  try {
    // Пока что — простые агрегаты.
    // Можно усовершенствовать позже.
    const usersRes = await db.query('SELECT COUNT(*)::int AS count FROM users');
    const reportsRes = await db.query('SELECT COUNT(*)::int AS count FROM reports');
    const locations = 140; // временно захардкожено

    const users = usersRes.rows[0]?.count || 0;
    const reports = reportsRes.rows[0]?.count || 0;

    // Примерно считаем кг пластика: 1 отчёт = 2 кг (просто чтобы были цифры)
    const plasticKg = reports * 2;

    res.json({
      users,
      plasticKg,
      locations
    });
  } catch (err) {
    console.error('Stats error', err);
    res.status(500).json({ message: 'Ошибка получения статистики' });
  }
});

module.exports = router;
