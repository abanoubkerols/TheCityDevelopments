const express = require('express');
const { listProjects, getProjectById, createProject, updateProject, setSpotlight, deleteProject } = require('../controllers/projectsController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Public
router.get('/', listProjects);
router.get('/:id', getProjectById);

// Protected (Admin Only)
router.post('/', requireAuth, createProject);
router.put('/:id', requireAuth, updateProject);
router.patch('/:id/spotlight', requireAuth, setSpotlight);
router.delete('/:id', requireAuth, deleteProject);

module.exports = router;
