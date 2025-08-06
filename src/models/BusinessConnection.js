const mongoose = require('mongoose');

const businessConnectionSchema = new mongoose.Schema({
  connectionId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  userId: {
    type: Number,
    required: true,
    index: true,
  },
  isEnabled: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const BusinessConnection = mongoose.model('BusinessConnection', businessConnectionSchema);

module.exports = BusinessConnection;
