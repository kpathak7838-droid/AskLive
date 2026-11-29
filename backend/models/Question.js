const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  authorName: { type: String, required: true },
  isAnonymous: { type: Boolean, default: false },
  text: { type: String, required: true },
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isAnswered: { type: Boolean, default: false }
}, { timestamps: true });

questionSchema.index({ eventId: 1 });

module.exports = mongoose.model('Question', questionSchema);