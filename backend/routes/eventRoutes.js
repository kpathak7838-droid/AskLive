const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const { createEvent, getEvents, getEventByCode, getEventStats } = require('../controllers/eventController');

const router = express.Router();

router.post('/', verifyToken, authorizeRoles('host', 'admin'), createEvent);
router.get('/', verifyToken, getEvents);
router.get('/:code', verifyToken, getEventByCode);
router.get('/:eventId/stats', verifyToken, getEventStats);

module.exports = router;