const Poll = require('../models/Poll');

const getPollsByEvent = async (req, res, next) => {
  try {
    const polls = await Poll.find({ eventId: req.params.eventId }).sort({ createdAt: -1 });
    res.json(polls);
  } catch (error) {
    next(error);
  }
};

const createPoll = async (req, res, next) => {
  try {
    const { question, options, eventCode } = req.body;
    const formattedOptions = options.map((opt) => ({ text: opt, votes: [] }));

    const poll = await Poll.create({
      eventId: req.params.eventId,
      question,
      options: formattedOptions
    });

    req.io.to(eventCode.toUpperCase()).emit('new_poll', poll);
    res.status(201).json(poll);
  } catch (error) {
    next(error);
  }
};

const voteOnPoll = async (req, res, next) => {
  try {
    const { optionIndex, eventCode } = req.body;
    const poll = await Poll.findById(req.params.pollId);
    if (!poll) {
      res.status(404);
      throw new Error('Poll not found');
    }

    const userId = req.user.id;
    poll.options.forEach((opt) => {
      opt.votes = opt.votes.filter((id) => id.toString() !== userId);
    });

    if (poll.options[optionIndex]) {
      poll.options[optionIndex].votes.push(userId);
    }

    await poll.save();
    req.io.to(eventCode.toUpperCase()).emit('update_poll', poll);
    res.json(poll);
  } catch (error) {
    next(error);
  }
};

module.exports = { getPollsByEvent, createPoll, voteOnPoll };