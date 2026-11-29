const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const { getQuestionsByEvent, postQuestion, toggleUpvote, toggleAnswered } = require('../controllers/questionController');

const router = express.Router();

router.get('/:eventId', verifyToken, getQuestionsByEvent);
router.post('/:eventId', verifyToken, postQuestion);
router.patch('/:id/upvote', verifyToken, toggleUpvote);
router.patch('/:id/answer', verifyToken, authorizeRoles('host', 'admin'), toggleAnswered);

module.exports = router;