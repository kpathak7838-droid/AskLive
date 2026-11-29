const mongoose = require('mongoose');
const Event = require('../models/Event');
const Question = require('../models/Question');
const Poll = require('../models/Poll');

const createEvent = async (req, res, next) => {
  try {
    const { title, code } = req.body;
    const formattedCode = code.trim().toUpperCase();

    const exists = await Event.findOne({ code: formattedCode });
    if (exists) {
      res.status(400);
      throw new Error('Event code already exists');
    }

    const event = await Event.create({
      title,
      code: formattedCode,
      host: req.user.id
    });

    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
};

const getEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ isActive: true })
      .populate('host', 'name')
      .sort({ createdAt: -1 });
    res.json(events);
  } catch (error) {
    next(error);
  }
};

const getEventByCode = async (req, res, next) => {
  try {
    const event = await Event.findOne({ code: req.params.code.toUpperCase() })
      .populate('host', 'name');
    if (!event) {
      res.status(404);
      throw new Error('Seminar room not found');
    }
    res.json(event);
  } catch (error) {
    next(error);
  }
};

// MongoDB Aggregation Pipeline for Engagement Summary
const getEventStats = async (req, res, next) => {
  try {
    const eventObjectId = new mongoose.Types.ObjectId(req.params.eventId);

    const summary = await Question.aggregate([
      { $match: { eventId: eventObjectId } },
      {
        $group: {
          _id: '$eventId',
          totalQuestions: { $sum: 1 },
          answeredQuestions: { $sum: { $cond: ['$isAnswered', 1, 0] } },
          totalUpvotes: { $sum: { $size: '$upvotes' } }
        }
      }
    ]);

    const totalPolls = await Poll.countDocuments({ eventId: eventObjectId });

    res.json({
      totalQuestions: summary[0]?.totalQuestions || 0,
      answeredQuestions: summary[0]?.answeredQuestions || 0,
      totalUpvotes: summary[0]?.totalUpvotes || 0,
      totalPolls
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createEvent, getEvents, getEventByCode, getEventStats };