const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { generateReportAndSend, previewReport } = require('../controllers/reportController');

router.post('/send', auth, generateReportAndSend);
router.post('/preview', auth, previewReport);

module.exports = router;
