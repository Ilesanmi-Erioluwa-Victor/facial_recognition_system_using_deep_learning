const express = require('express');
const {
  checkIn,
  checkOut,
  listAttendance,
  exportAttendanceCSV,
  exportLogsCSV,
} = require('../controllers/attendanceController');

const router = express.Router();

router.post('/check-in', checkIn);
router.post('/check-out', checkOut);
router.get('/', listAttendance);
router.get('/export/attendance', exportAttendanceCSV);
router.get('/export/logs', exportLogsCSV);

module.exports = router;
