const express = require('express');
const { getSettings, updateSettings, getBackup } = require('../controllers/settingsController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', getSettings);
router.put('/', requireAuth, updateSettings);
router.get('/backup', requireAuth, getBackup);

module.exports = router;
