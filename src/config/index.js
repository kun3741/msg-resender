require('dotenv').config();

module.exports = {
  BOT_TOKEN: process.env.BOT_TOKEN,
  TARGET_CHAT_ID: parseInt(process.env.TARGET_CHAT_ID),
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/telegram-bot'
};