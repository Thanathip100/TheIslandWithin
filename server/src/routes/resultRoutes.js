const express = require('express');
const { addResult, getResultsByUser } = require('../store/authStore');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.use(authRequired);

// ประวัติการทำแบบทดสอบของผู้ใช้
router.get('/', async (req, res) => {
  const results = await getResultsByUser(req.user.id);
  res.json({ results, total: results.length });
});

// บันทึกผลเมื่อทำแบบทดสอบเสร็จ
router.post('/', async (req, res) => {
  const { result, pairs, answers } = req.body || {};

  if (typeof result !== 'string' || !/^[IENSFTJP]{4}$/.test(result)) {
    return res.status(400).json({ message: 'ผลลัพธ์ MBTI ไม่ถูกต้อง' });
  }

  const saved = await addResult(req.user.id, {
    result,
    pairs: Array.isArray(pairs) ? pairs : [],
    answers: Array.isArray(answers) ? answers : []
  });

  res.status(201).json({ result: saved });
});

module.exports = router;
