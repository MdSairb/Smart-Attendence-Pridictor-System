const Subject = require('../models/Subject');
const AttendanceLog = require('../models/AttendanceLog');

// GET /api/subjects
const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ subjects });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch subjects', error: error.message });
  }
};

// POST /api/subjects
const createSubject = async (req, res) => {
  try {
    const { name, code, totalClasses, attendedClasses, minRequired } = req.body;

    const subject = await Subject.create({
      user: req.user._id,
      name,
      code,
      totalClasses: totalClasses || 0,
      attendedClasses: attendedClasses || 0,
      minRequired: minRequired || req.user.minAttendanceRequired || 75,
    });

    res.status(201).json({ message: 'Subject created', subject });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create subject', error: error.message });
  }
};

// PUT /api/subjects/:id
const updateSubject = async (req, res) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    const { name, code, totalClasses, attendedClasses, minRequired } = req.body;
    if (name !== undefined) subject.name = name;
    if (code !== undefined) subject.code = code;
    if (totalClasses !== undefined) subject.totalClasses = totalClasses;
    if (attendedClasses !== undefined) subject.attendedClasses = attendedClasses;
    if (minRequired !== undefined) subject.minRequired = minRequired;

    await subject.save();
    res.json({ message: 'Subject updated', subject });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update subject', error: error.message });
  }
};

// DELETE /api/subjects/:id
const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    // Delete associated logs
    await AttendanceLog.deleteMany({ subject: req.params.id });

    res.json({ message: 'Subject deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete subject', error: error.message });
  }
};

// POST /api/subjects/:id/mark
const markAttendance = async (req, res) => {
  try {
    const { status, date, note } = req.body;
    const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    // Update counts
    subject.totalClasses += 1;
    if (status === 'present') subject.attendedClasses += 1;
    await subject.save();

    // Log the entry
    const log = await AttendanceLog.create({
      user: req.user._id,
      subject: subject._id,
      date: date || new Date(),
      status,
      note,
    });

    res.status(201).json({ message: `Marked as ${status}`, subject, log });
  } catch (error) {
    res.status(500).json({ message: 'Failed to mark attendance', error: error.message });
  }
};

// GET /api/subjects/:id/logs
const getSubjectLogs = async (req, res) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    const logs = await AttendanceLog.find({ subject: req.params.id })
      .sort({ date: -1 })
      .limit(50);

    res.json({ logs });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch logs', error: error.message });
  }
};

module.exports = { getSubjects, createSubject, updateSubject, deleteSubject, markAttendance, getSubjectLogs };
