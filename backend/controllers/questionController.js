const Question = require('../models/Question');

const getQuestionsByEvent = async (req, res, next) => {
  try {
    const questions = await Question.find({ eventId: req.params.eventId }).sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    next(error);
  }
};

const postQuestion = async (req, res, next) => {
  try {
    const { text, isAnonymous, eventCode } = req.body;
    const question = await Question.create({
      eventId: req.params.eventId,
      authorName: isAnonymous ? 'Anonymous' : req.user.name,
      isAnonymous: Boolean(isAnonymous),
      text
    });

    req.io.to(eventCode.toUpperCase()).emit('new_question', question);
    res.status(201).json(question);
  } catch (error) {
    next(error);
  }
};

const toggleUpvote = async (req, res, next) => {
  try {
    const { eventCode } = req.body;
    const question = await Question.findById(req.params.id);
    if (!question) {
      res.status(404);
      throw new Error('Question not found');
    }

    const userId = req.user.id;
    const alreadyUpvoted = question.upvotes.some((id) => id.toString() === userId);

    if (alreadyUpvoted) {
      question.upvotes = question.upvotes.filter((id) => id.toString() !== userId);
    } else {
      question.upvotes.push(userId);
    }

    await question.save();
    req.io.to(eventCode.toUpperCase()).emit('update_question', question);
    res.json(question);
  } catch (error) {
    next(error);
  }
};

const toggleAnswered = async (req, res, next) => {
  try {
    const { eventCode } = req.body;
    const question = await Question.findById(req.params.id);
    if (!question) {
      res.status(404);
      throw new Error('Question not found');
    }

    question.isAnswered = !question.isAnswered;
    await question.save();

    req.io.to(eventCode.toUpperCase()).emit('update_question', question);
    res.json(question);
  } catch (error) {
    next(error);
  }
};

module.exports = { getQuestionsByEvent, postQuestion, toggleUpvote, toggleAnswered };