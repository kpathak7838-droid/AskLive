const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const { getPollsByEvent, createPoll, voteOnPoll } = require('../controllers/pollController');

const router = express.Router();

router.get('/:eventId', verifyToken, getPollsByEvent);
router.post('/:eventId', verifyToken, authorizeRoles('host', 'admin'), createPoll);
router.patch('/:pollId/vote', verifyToken, voteOnPoll);

module.exports = router;