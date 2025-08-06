const { Telegraf, Markup } = require('telegraf');
const config = require('./config');
const logger = require('./utils/logger');
const DatabaseService = require('./services/database');
const registerHandlers = require('./handlers');

const startBot = async () => {
  const bot = new Telegraf(config.BOT_TOKEN);
  const databaseService = new DatabaseService();

  try {
    await databaseService.connect(config.MONGO_URI);
    console.log('💾 База даних підключена успішно!');
  } catch (error) {
    console.error('❌ Помилка підключення до бази даних:', error);
    process.exit(1);
  }

  registerHandlers(bot, databaseService);

  bot.on('business_connection', async (ctx) => {
    const connection = ctx.update.business_connection;
    try {
      await databaseService.saveBusinessConnection(connection);
      logger.info(`Оброблено оновлення бізнес-з'єднання: ID ${connection.id}, Enabled: ${connection.is_enabled}`);
    } catch (error) {
      logger.error('Помилка обробки оновлення бізнес-з\'єднання:', { error, connection });
    }
  });

  bot.on('message', async (ctx, next) => {
    const message = ctx.message;

    if (message && message.from.id === config.TARGET_CHAT_ID && message.reply_to_message) {
      try {
        const originalMessage = await databaseService.getMessageByAdminId(message.reply_to_message.message_id);

        if (originalMessage) {
          await bot.telegram.sendMessage(originalMessage.chatId, message.text, {
            business_connection_id: originalMessage.businessConnectionId,
          });
          logger.info(`Відповідь адміністратора відправлена користувачу ${originalMessage.telegramUserId}`);
        } else {
          logger.warn(`Не вдалося знайти оригінальне повідомлення для відповіді адміністратора`, { replyToId: message.reply_to_message.message_id });
        }
      } catch (error) {
        logger.error('Помилка при відправці відповіді адміністратора:', { error, message });
      }
    } else {
      return next();
    }
  });

  // Запуск бота
  try {
    await bot.launch();
    console.log('🚀 Бот запущений і готовий до роботи!');
    console.log(`📨 Повідомлення будуть пересилатися в чат ID: ${config.TARGET_CHAT_ID}`);
    console.log('✏️ Відстеження редагування повідомлень: увімкнено');
    console.log('🗑️ Відстеження видалення повідомлень: увімкнено');
    console.log('👥 Панель управління: доступна адміністратору');

    // Graceful stop
    process.once('SIGINT', () => bot.stop('SIGINT'));
    process.once('SIGTERM', () => bot.stop('SIGTERM'));
  } catch (error) {
    console.error('❌ Помилка при запуску бота:', error);
    process.exit(1); // Вихід з помилкою
  }
};

startBot();
