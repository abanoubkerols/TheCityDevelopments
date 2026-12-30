const express = require('express');
const { createInquiry, listInquiries, updateInquiryStatus, deleteInquiry } = require('../controllers/inquiriesController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Public submission
router.post('/', createInquiry);

// Protected (Admin Only)
router.get('/', requireAuth, listInquiries);
router.patch('/:id/status', requireAuth, updateInquiryStatus);
router.delete('/:id', requireAuth, deleteInquiry);

module.exports = router;
