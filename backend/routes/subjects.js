const express = require('express');
const router = express.Router();
const {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  markAttendance,
  getSubjectLogs,
} = require('../controllers/subjectController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', getSubjects);
router.post('/', createSubject);
router.put('/:id', updateSubject);
router.delete('/:id', deleteSubject);
router.post('/:id/mark', markAttendance);
router.get('/:id/logs', getSubjectLogs);

module.exports = router;
