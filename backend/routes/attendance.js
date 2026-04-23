const express = require('express');
const router = express.Router();
const { getSummary, predict } = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/summary', getSummary);
router.post('/predict', predict);

module.exports = router;
