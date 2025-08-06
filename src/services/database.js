const mongoose = require('mongoose');
const User = require('../models/User');
const Message = require('../models/Message');
const BusinessConnection = require('../models/BusinessConnection');
const logger = require('../utils/logger');
const config = require('../config');

class DatabaseService {
  constructor() {
    this.isConnected = false;
  }

  // Підключення до MongoDB
  async connect(connectionString = config.MONGODB_URI) {
    try {
      await mongoose.connect(connectionString, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      this.isConnected = true;
      logger.info('Підключення до MongoDB успішно встановлено');
    } catch (error) {
      logger.error('Помилка підключення до MongoDB:', error);
      throw error;
    }
  }

  // Збереження або оновлення бізнес-з'єднання
  async saveBusinessConnection(connectionData) {
    try {
      const connection = await BusinessConnection.findOneAndUpdate(
        { connectionId: connectionData.id },
        {
          userId: connectionData.user_id,
          isEnabled: connectionData.is_enabled,
        },
        { upsert: true, new: true }
      );
      logger.info(`Бізнес-з'єднання збережено/оновлено: ID ${connection.connectionId} для користувача ${connection.userId}`);
      return connection;
    } catch (error) {
      logger.error('Помилка збереження бізнес-з\'єднання:', error);
      throw error;
    }
  }

  // Отримання бізнес-з'єднання за ID
  async getBusinessConnection(connectionId) {
    try {
      return await BusinessConnection.findOne({ connectionId: connectionId, isEnabled: true });
    } catch (error) {
      logger.error('Помилка отримання бізнес-з\'єднання:', error);
      throw error;
    }
  }

  // Створення або оновлення користувача
  async saveUser(userData) {
    try {
      const user = await User.findOneAndUpdate(
        { telegramId: userData.id },
        {
          username: userData.username || null,
          firstName: userData.first_name,
          lastName: userData.last_name || null,
          isPremium: userData.is_premium || false,
          languageCode: userData.language_code || null,
        },
        { upsert: true, new: true }
      );
      logger.info(`Користувача збережено: ${user.firstName} (@${user.username})`);
      return user;
    } catch (error) {
      logger.error('Помилка збереження користувача:', error);
      throw error;
    }
  }

  // Збереження повідомлення
  async saveMessage(messageData, businessConnectionId) {
    try {
      // Спочатку зберігаємо користувача
      const user = await this.saveUser(messageData.from);

      // Визначаємо тип повідомлення
      let messageType = 'other';
      let fileData = null;

      if (messageData.text) messageType = 'text';
      else if (messageData.photo) {
        messageType = 'photo';
        fileData = {
          fileId: messageData.photo[messageData.photo.length - 1].file_id,
          fileSize: messageData.photo[messageData.photo.length - 1].file_size
        };
      }
      else if (messageData.video) {
        messageType = 'video';
        fileData = {
          fileId: messageData.video.file_id,
          fileName: messageData.video.file_name,
          fileSize: messageData.video.file_size,
          mimeType: messageData.video.mime_type
        };
      }
      else if (messageData.document) {
        messageType = 'document';
        fileData = {
          fileId: messageData.document.file_id,
          fileName: messageData.document.file_name,
          fileSize: messageData.document.file_size,
          mimeType: messageData.document.mime_type
        };
      }
      else if (messageData.voice) {
        messageType = 'voice';
        fileData = {
          fileId: messageData.voice.file_id,
          fileSize: messageData.voice.file_size,
          mimeType: messageData.voice.mime_type
        };
      }
      else if (messageData.audio) {
        messageType = 'audio';
        fileData = {
          fileId: messageData.audio.file_id,
          fileName: messageData.audio.file_name,
          fileSize: messageData.audio.file_size,
          mimeType: messageData.audio.mime_type
        };
      }
      else if (messageData.sticker) {
        messageType = 'sticker';
        fileData = {
          fileId: messageData.sticker.file_id,
          fileSize: messageData.sticker.file_size
        };
      }

      const message = new Message({
        messageId: messageData.message_id,
        businessConnectionId: businessConnectionId,
        userId: user._id,
        telegramUserId: messageData.from.id,
        chatId: messageData.chat.id,
        chatType: messageData.chat.type,
        text: messageData.text || null,
        caption: messageData.caption || null,
        messageType: messageType,
        date: new Date(messageData.date * 1000),
        fileData: fileData,
        isEdited: false,
        isDeleted: false,
        editHistory: [],
        deletedAt: null,
        forwardedToAdminMessageId: null,
        forwardedToOwnerMessageId: null,
      });

      await message.save();
      logger.info(`Повідомлення збережено: ID ${messageData.message_id} від ${user.firstName}`);
      return message;
    } catch (error) {
      logger.error('Помилка збереження повідомлення:', error);
      throw error;
    }
  }

  // Оновлення повідомлення (для редагування)
  async updateMessage(messageId, businessConnectionId, newText) {
    try {
      const message = await Message.findOne({
        messageId: messageId,
        businessConnectionId: businessConnectionId
      });

      if (message) {
        message.editHistory.push({
          oldText: message.text,
          newText: newText,
          editedAt: new Date()
        });
        message.text = newText;
        message.isEdited = true;
        await message.save();
        logger.info(`Повідомлення відредаговано: ID ${messageId}`);
        return message;
      }
      return null;
    } catch (error) {
      logger.error('Помилка оновлення повідомлення:', error);
      throw error;
    }
  }

  // Знаходження повідомлення за ID повідомлення, пересланого адміну
  async getMessageByAdminId(adminMessageId) {
    try {
      return await Message.findOne({ forwardedToAdminMessageId: adminMessageId });
    } catch (error) {
      logger.error('Помилка отримання повідомлення за ID адміну:', error);
      throw error;
    }
  }

  // Збереження ID пересланих повідомлень
  async updateForwardedIds(messageId, businessConnectionId, adminMsgId, ownerMsgId) {
    try {
      const result = await Message.findOneAndUpdate(
        { messageId: messageId, businessConnectionId: businessConnectionId },
        {
          forwardedToAdminMessageId: adminMsgId,
          forwardedToOwnerMessageId: ownerMsgId,
        },
        { new: true }
      );
      if (result) {
        logger.info(`ID пересланих повідомлень оновлені для повідомлення ${messageId}`);
      }
      return result;
    } catch (error) {
      logger.error('Помилка оновлення ID пересланих повідомлень:', error);
      throw error;
    }
  }

  // Позначення повідомлення як видаленого
  async deleteMessage(messageId, businessConnectionId) {
    try {
      const message = await Message.findOneAndUpdate(
        {
          messageId: messageId,
          businessConnectionId: businessConnectionId
        },
        {
          isDeleted: true,
          deletedAt: new Date()
        },
        { new: true }
      );

      if (message) {
        logger.info(`Повідомлення позначено як видалене: ID ${messageId}`);
      }
      return message;
    } catch (error) {
      logger.error('Помилка видалення повідомлення:', error);
      throw error;
    }
  }

  // Отримання списку користувачів з кількістю повідомлень
  async getUsers(limit = 50) {
    try {
      const users = await User.aggregate([
        {
          $lookup: {
            from: 'messages',
            localField: '_id',
            foreignField: 'userId',
            as: 'messages'
          }
        },
        {
          $addFields: {
            messageCount: { $size: '$messages' },
            lastMessage: { $max: '$messages.date' }
          }
        },
        {
          $match: {
            messageCount: { $gt: 0 }
          }
        },
        {
          $sort: { lastMessage: -1 }
        },
        {
          $limit: limit
        }
      ]);

      return users;
    } catch (error) {
      logger.error('Помилка отримання користувачів:', error);
      throw error;
    }
  }

  // Отримання повідомлень користувача
  async getUserMessages(telegramUserId, limit = 20) {
    try {
      const messages = await Message.find({
        telegramUserId: telegramUserId,
        isDeleted: false
      })
      .populate('userId', 'firstName lastName username')
      .sort({ date: -1 })
      .limit(limit);

      return messages;
    } catch (error) {
      logger.error('Помилка отримання повідомлень користувача:', error);
      throw error;
    }
  }

  // Отримання статистики
  async getStats() {
    try {
      const totalUsers = await User.countDocuments();
      const totalMessages = await Message.countDocuments({ isDeleted: false });
      const deletedMessages = await Message.countDocuments({ isDeleted: true });
      
      const messageTypes = await Message.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$messageType', count: { $sum: 1 } } }
      ]);

      return {
        totalUsers,
        totalMessages,
        deletedMessages,
        messageTypes: messageTypes.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      };
    } catch (error) {
      logger.error('Помилка отримання статистики:', error);
      throw error;
    }
  }
}

module.exports = DatabaseService;
