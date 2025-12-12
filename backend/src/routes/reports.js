const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');
const auth = require('../middleware/auth');
const { coinsPerReport } = require('../config');

const router = express.Router();

const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, name);
  }
});

const upload = multer({ storage });

// POST /api/reports/upload
router.post('/upload', auth, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Файл не загружен' });
    }

    const userId = req.user.id;
    const description = req.body.description || '';
    const imagePath = '/uploads/' + req.file.filename;

    const coins = coinsPerReport;

    await db.query(
      'INSERT INTO reports (user_id, image_path, description, coins_awarded) VALUES ($1, $2, $3, $4)',
      [userId, imagePath, description, coins]
    );

    const updatedUser = await db.query(
      'UPDATE users SET eco_coins = eco_coins + $1 WHERE id = $2 RETURNING id, username, email, eco_coins',
      [coins, userId]
    );

    res.status(201).json({
      message: `Отчёт загружен, начислено ${coins} Ecocoin`,
      user: updatedUser.rows[0],
      report: {
        image_path: imagePath,
        description,
        coins_awarded: coins
      }
    });
  } catch (err) {
    console.error('Upload report error', err);
    res.status(500).json({ message: 'Ошибка сервера при загрузке отчёта' });
  }
});

// История отчётов текущего пользователя
router.get('/my', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await db.query(
      'SELECT id, image_path, description, coins_awarded, created_at FROM reports WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Get my reports error', err);
    res.status(500).json({ message: 'Ошибка сервера при получении отчётов' });
  }
});


module.exports = router;
