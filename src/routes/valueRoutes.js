const express = require('express');
const { listValues, createValue, updateValue, deleteValue } = require('../controllers/valuesController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', listValues);
router.post('/', requireAuth, createValue);
router.put('/:id', requireAuth, updateValue);
router.delete('/:id', requireAuth, deleteValue);

module.exports = router;
