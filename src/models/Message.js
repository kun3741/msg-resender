const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  messageId: {
    type: Number,
    required: true,
    index: true
  },
  businessConnectionId: {
    type: String,
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  telegramUserId: {
    type: Number,
    required: true,
    index: true
  },
  chatId: {
    type: Number,
    required: true
  },
  chatType: {
    type: String
  },
  text: {
    type: String
  },
  caption: {
    type: String
  },
  messageType: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  fileData: {
    type: Object
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  editHistory: [{
    oldText: String,
    newText: String,
    editedAt: {
      type: Date,
      default: Date.now
    }
  }],
  deletedAt: {
    type: Date
  },
  forwardedToAdminMessageId: {
    type: Number
  },
  forwardedToOwnerMessageId: {
    type: Number
  }
});

// Складений індекс для швидкого пошуку
messageSchema.index({ telegramUserId: 1, date: -1 });
messageSchema.index({ chatId: 1, date: -1 });
messageSchema.index({ messageId: 1, businessConnectionId: 1 }, { unique: true });

module.exports = mongoose.model('Message', messageSchema);
