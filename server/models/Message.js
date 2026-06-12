const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  room:    { type: String, required: true },      // e.g. "general"
  content: { type: String, required: true },
  type:    { type: String, enum: ['text', 'emoji'], default: 'text' },
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);