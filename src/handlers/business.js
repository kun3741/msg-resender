const logger = require('../utils/logger');
const messageStorage = require('../utils/messageStorage');
const config = require('../config');

const getMessageType = (message) => {
  if (message.text) return 'text';
  if (message.photo) return 'photo';
  if (message.video) return 'video';
  if (message.document) return 'document';
  if (message.voice) return 'voice';
  if (message.audio) return 'audio';
  if (message.sticker) return 'sticker';
  return 'other';
};

// Обробник бізнес-повідомлень - функція для пересилання повідомлень
const handleBusinessMessage = (databaseService) => async (ctx) => {
  const message = ctx.update.business_message;
  
  if (!message) {
    logger.error('Не вдалося витягти об\'єкт повідомлення з контексту', {
      update: JSON.stringify(ctx.update, null, 2)
    });
    return;
  }

  const businessConnectionId = message.business_connection_id;

  try {
    // Перевіряємо, що з'єднання активне
    const connection = await databaseService.getBusinessConnection(businessConnectionId);
    if (!connection) {
      logger.warn(`Повідомлення від невідомого бізнес-з'єднання`, { businessConnectionId });
      return;
    }
    // Ігноруємо повідомлення з бізнес-чату самого адміністратора, щоб уникнути дублювання
    if (connection.userId === config.TARGET_CHAT_ID) {
      logger.info(`Ігнорування повідомлення від власного бізнес-акаунту адміністратора.`);
      return;
    }

    // Зберігаємо повідомлення в базу даних
    const savedMessage = await databaseService.saveMessage(message, businessConnectionId);
    
    // Копіюємо повідомлення адміністратору
    const adminMessage = await ctx.telegram.copyMessage(
      config.TARGET_CHAT_ID,
      message.chat.id,
      message.message_id
    );

    // Оновлюємо ID пересланного повідомлення в базі
    await databaseService.updateForwardedIds(
      savedMessage.messageId,
      businessConnectionId,
      adminMessage.message_id,
      null
    );

    logger.info(`Повідомлення ${savedMessage.messageId} від ${message.from.first_name} переслано адміністратору як ${adminMessage.message_id}`);

  } catch (error) {
    logger.error('Загальна помилка в handleBusinessMessage', { 
        error: error.message,
        stack: error.stack,
        update: JSON.stringify(ctx.update, null, 2)
    });
  }
};

// Обробник відредагованих бізнес-повідомлень
const handleEditedBusinessMessage = (databaseService) => async (ctx) => {
  const message = ctx.update.edited_business_message;
  const businessConnectionId = message.business_connection_id;

  if (!message) {
    logger.error('Не вдалося витягти відредаговане повідомлення з контексту', {
      update: JSON.stringify(ctx.update, null, 2)
    });
    return;
  }

  try {
    // Перевіряємо, що з'єднання активне і не належить адміністратору
    const connection = await databaseService.getBusinessConnection(businessConnectionId);
    if (!connection || connection.userId === config.TARGET_CHAT_ID) {
      logger.warn(`Спроба редагування від неавторизованого або власного з'єднання`, { businessConnectionId });
      return;
    }

    const updatedMessage = await databaseService.updateMessage(message.message_id, businessConnectionId, message.text);
    
    if (updatedMessage && updatedMessage.forwardedToAdminMessageId) {
      try {
        // Для простоти припускаємо, що редагуються тільки текстові повідомлення
        await ctx.telegram.editMessageText(
          config.TARGET_CHAT_ID,
          updatedMessage.forwardedToAdminMessageId,
          null,
          message.text
        );
        logger.info(`Відредаговане повідомлення ${updatedMessage.messageId} оновлено у адміністратора`);
      } catch (e) {
        logger.error('Не вдалося відредагувати повідомлення у адміністратора', { error: e.message });
      }
    }
  } catch (error) {
    logger.error('Помилка при обробці відредагованого повідомлення', { error, message });
  }
};

// Обробник видалених бізнес-повідомлень
const handleDeletedBusinessMessage = (databaseService) => async (ctx) => {
  const deletedInfo = ctx.update.deleted_business_messages;
  const businessConnectionId = deletedInfo.business_connection_id;

  if (!deletedInfo || !deletedInfo.messages) {
    logger.error('Не вдалося витягти інформацію про видалення з контексту', {
      update: JSON.stringify(ctx.update, null, 2)
    });
    return;
  }

  try {
    // Перевіряємо, що з'єднання активне і не належить адміністратору
    const connection = await databaseService.getBusinessConnection(businessConnectionId);
    if (!connection || connection.userId === config.TARGET_CHAT_ID) {
      logger.warn(`Спроба видалення від неавторизованого або власного з'єднання`, { businessConnectionId });
      return;
    }

    for (const message of deletedInfo.messages) {
      const deletedMessage = await databaseService.deleteMessage(message.message_id, businessConnectionId);
      if (deletedMessage && deletedMessage.forwardedToAdminMessageId) {
        try {
          await ctx.telegram.deleteMessage(
            config.TARGET_CHAT_ID,
            deletedMessage.forwardedToAdminMessageId
          );
          logger.info(`Видалене повідомлення ${deletedMessage.messageId} видалено у адміністратора`);
        } catch (e) {
          logger.error('Не вдалося видалити повідомлення у адміністратора', { error: e.message });
        }
      }
    }
  } catch (error) {
    logger.error('Помилка при обробці видалення повідомлення', { error, deletedInfo });
  }
};

module.exports = {
  handleBusinessMessage,
  handleEditedBusinessMessage,
  handleDeletedBusinessMessage,
};