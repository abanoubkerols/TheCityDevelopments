const express = require('express');
const { listLeaders, createLeader, updateLeader, deleteLeader } = require('../controllers/leadersController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', listLeaders);
router.post('/', requireAuth, createLeader);
router.put('/:id', requireAuth, updateLeader);
router.delete('/:id', requireAuth, deleteLeader);

module.exports = router;
