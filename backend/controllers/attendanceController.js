const Subject = require('../models/Subject');

// GET /api/attendance/summary
const getSummary = async (req, res) => {
  try {
    const subjects = await Subject.find({ user: req.user._id });

    const totalClasses = subjects.reduce((sum, s) => sum + s.totalClasses, 0);
    const attendedClasses = subjects.reduce((sum, s) => sum + s.attendedClasses, 0);
    const overallPct = totalClasses > 0 ? parseFloat(((attendedClasses / totalClasses) * 100).toFixed(2)) : 0;
    const minRequired = req.user.minAttendanceRequired || 75;

    let status = 'safe';
    if (overallPct < minRequired - 10) status = 'critical';
    else if (overallPct < minRequired) status = 'risk';

    let classesNeeded = 0;
    if (status !== 'safe') {
      let a = attendedClasses, t = totalClasses;
      while (((a + classesNeeded) / (t + classesNeeded)) * 100 < minRequired) classesNeeded++;
    }

    let canBunk = 0;
    if (status === 'safe') {
      let t = totalClasses;
      while (((attendedClasses) / (t + canBunk + 1)) * 100 >= minRequired) canBunk++;
    }

    const subjectSummary = subjects.map((s) => ({
      id: s._id,
      name: s.name,
      code: s.code,
      totalClasses: s.totalClasses,
      attendedClasses: s.attendedClasses,
      attendancePercentage: s.attendancePercentage,
      status: s.status,
      classesNeeded: s.classesNeeded,
      canBunk: s.canBunk,
    }));

    res.json({
      overall: {
        totalClasses,
        attendedClasses,
        missedClasses: totalClasses - attendedClasses,
        attendancePercentage: overallPct,
        minRequired,
        status,
        classesNeeded,
        canBunk,
      },
      subjects: subjectSummary,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get summary', error: error.message });
  }
};

// POST /api/attendance/predict
const predict = async (req, res) => {
  try {
    const { totalClasses, attendedClasses, upcomingClasses, plannedAttend, minRequired } = req.body;

    const minPct = minRequired || req.user.minAttendanceRequired || 75;
    const newTotal = totalClasses + upcomingClasses;
    const newAttended = attendedClasses + plannedAttend;
    const futurePct = newTotal > 0 ? parseFloat(((newAttended / newTotal) * 100).toFixed(2)) : 0;

    let status = 'safe';
    if (futurePct < minPct - 10) status = 'critical';
    else if (futurePct < minPct) status = 'risk';

    let classesNeeded = 0;
    if (status !== 'safe') {
      let a = newAttended, t = newTotal;
      while (((a + classesNeeded) / (t + classesNeeded)) * 100 < minPct) classesNeeded++;
    }

    // Min classes to attend from upcoming to be safe
    let minToAttend = 0;
    if (futurePct < minPct) {
      for (let i = plannedAttend; i <= upcomingClasses; i++) {
        const testPct = ((attendedClasses + i) / (totalClasses + upcomingClasses)) * 100;
        if (testPct >= minPct) { minToAttend = i; break; }
      }
    }

    res.json({
      current: {
        totalClasses,
        attendedClasses,
        percentage: totalClasses > 0 ? parseFloat(((attendedClasses / totalClasses) * 100).toFixed(2)) : 0,
      },
      predicted: {
        totalClasses: newTotal,
        attendedClasses: newAttended,
        percentage: futurePct,
        status,
        classesNeeded,
        minToAttendFromUpcoming: minToAttend,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Prediction failed', error: error.message });
  }
};

module.exports = { getSummary, predict };
