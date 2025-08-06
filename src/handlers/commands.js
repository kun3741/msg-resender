const { Markup } = require('telegraf');
const { getActivationKeyboard, getSecondKeyboard, getChatsPanelKeyboard, getChatViewKeyboard } = require('../keyboards');
const messageStorage = require('../utils/messageStorage');
const config = require('../config');
const logger = require('../utils/logger');
const path = require('path');
const fs = require('fs');

// Функція перевірки, чи є користувач адміністратором
const isAdmin = (userId) => userId === config.TARGET_CHAT_ID;

const handleStart = async (ctx) => {
  // await ctx.reply("⭐️ Ви отримали 25 Зірок за запуск бота!", getSecondKeyboard());
  const text = `
🌟 Ласкаво просимо!

📌 З чого почати?
1️⃣ Підключіть бота до вашого бізнес-акаунту
2️⃣ Слідкуйте за сповіщеннями у вказаному чаті

🚀 Підключайтесь і починайте використовувати!

👉 /auth — інструкція по підключенню до бізнес-акаунту
  `;
  await ctx.reply(text, getActivationKeyboard());
};

const handleAuth = async (ctx) => {
  const text = `
📚Інструкція по підключенню бота до бізнес-акаунту

1️⃣ Відкрийте налаштування Telegram
2️⃣ Знайдіть розділ "Telegram для бізнесу" 
3️⃣ Виберіть вкладку "Чат-боти" 
4️⃣ У відкрившомуся полі введіть username вашого бота і натисніть "Додати"

🎁 Готово!
✔️ Бот успішно підключений до вашого бізнес-акаунту
  `;
  const photoPath = path.join(__dirname, '../../photo.jpg');
  if (fs.existsSync(photoPath)) {
    await ctx.replyWithPhoto({ source: photoPath }, { caption: text });
  } else {
    await ctx.reply(text);
  }
};

const handleMenu = async (ctx) => {
  const text = `
📨 Message Forwarder Bot
— Цей бот автоматично пересилає всі повідомлення з вашого бізнес-акаунту у вказаний чат.

💬 Підтримувані типи повідомлень:
• Текстові повідомлення
• Фотографії
• Відео
• Документи
• Голосові повідомлення
• Стікери
• Аудіо

Щоб почати пересилання, підключіть бота до свого бізнес-акаунту. Інструкція нижче 👇
  `;
  await ctx.reply(text, getActivationKeyboard());
};

const handleInstructionCallback = async (ctx) => {
  const text = `
📚Інструкція по підключенню бота до бізнес-акаунту

1️⃣ Відкрийте налаштування Telegram
2️⃣ Знайдіть розділ "Telegram для бізнесу" 
3️⃣ Виберіть вкладку "Чат-боти" 
4️⃣ У відкрившомуся полі введіть username вашого бота і натисніть "Додати"

🎁 Готово!
✔️ Бот успішно підключений до вашого бізнес-акаунту
✔️ Всі повідомлення будуть автоматично пересилатися

📨 Тепер всі повідомлення у ваш бізнес-акаунт будуть пересилатися у вказаний чат!

👉 Потрібна допомога? Зверніться до адміністратора
  `;
  await ctx.answerCbQuery();
  const photoPath = path.join(__dirname, '../../photo.jpg');
  if (fs.existsSync(photoPath)) {
    await ctx.replyWithPhoto({ source: photoPath }, { caption: text });
  } else {
    await ctx.reply(text);
  }
};

const handleStats = (databaseService) => async (ctx) => {
  try {
    // Отримуємо статистику з бази даних
    const dbStats = await databaseService.getStats();
    const memoryStats = messageStorage.getStats();
    
    const text = `
📊 Статистика бота:

💾 База даних:
- Всього користувачів: ${dbStats.totalUsers}
- Всього повідомлень: ${dbStats.totalMessages}
- Видалених повідомлень: ${dbStats.deletedMessages}

📝 Типи повідомлень:
${Object.entries(dbStats.messageTypes).map(([type, count]) => `- ${type}: ${count}`).join('\n')}

🧠 Кеш у пам'яті:
- Повідомлень у кеші: ${memoryStats.totalMessages}
    `;
    await ctx.reply(text);
  } catch (error) {
    logger.error('Помилка отримання статистики', { message: error.message, stack: error.stack });
    await ctx.reply('❌ Помилка при отриманні статистики. Перевірте підключення до бази даних.');
  }
};

const handleTest = async (ctx) => {
  try {
    await ctx.reply('🧪 Тестуємо з\'єднання...');
    await ctx.telegram.sendMessage(config.TARGET_CHAT_ID, 
      '✅ Тест зв\'язку успішний!\n\n' +
      `🆔 ID відправника: ${ctx.from.id}\n` +
      `👤 Ім'я відправника: ${ctx.from.first_name}\n` +
      `🎯 Цільовий чат: ${config.TARGET_CHAT_ID}\n` +
      `⏰ Час: ${new Date().toLocaleString('uk-UA')}`
    );
    await ctx.reply('✅ Повідомлення успішно відправлено у цільовий чат!');
  } catch (error) {
    await ctx.reply(`❌ Помилка при відправці: ${error.message}`);
    logger.error('Помилка в test команді', error);
  }
};

const handlePanel = (databaseService) => async (ctx) => {
    // Перевіряємо, чи є користувач адміністратором
    if (!isAdmin(ctx.from.id)) {
        await ctx.reply('❌ У вас немає прав доступу до панелі управління.');
        return;
    }

    try {
        // Отримуємо користувачів з бази даних
        const users = await databaseService.getUsers();
        
        if (users.length === 0) {
            await ctx.reply('🚫 Поки не було отримано жодного повідомлення від користувачів.', {
                reply_markup: {
                    inline_keyboard: [
                        [Markup.button.callback('🔄 Оновити', 'refresh_chats_0')],
                        [Markup.button.callback('❌ Закрити', 'close_panel')]
                    ]
                }
            });
            return;
        }
        const chats = users.map(user => ({
            id: user.telegramId,
            title: user.firstName + (user.lastName ? ` ${user.lastName}` : ''),
            count: user.messageCount,
            senderName: user.firstName + (user.lastName ? ` ${user.lastName}` : '') + (user.username ? ` (@${user.username})` : ''),
            lastMessage: user.lastMessage
        }));
        const keyboard = getChatsPanelKeyboard(chats, 0);
        await ctx.reply('👥 Панель управління чатами\n\nВиберіть користувача для перегляду історії повідомлень:', keyboard);
    } catch (error) {
        logger.error('Помилка завантаження панелі', { message: error.message, stack: error.stack });
        await ctx.reply('❌ Помилка при завантаженні панелі управління.');
    }
};

const handleChatsPage = (databaseService) => async (ctx) => {
    const page = parseInt(ctx.match[1], 10);
    
    try {
        const users = await databaseService.getUsers();
        const chats = users.map(user => ({
            id: user.telegramId,
            title: user.firstName + (user.lastName ? ` ${user.lastName}` : ''),
            count: user.messageCount,
            senderName: user.firstName + (user.lastName ? ` ${user.lastName}` : '') + (user.username ? ` (@${user.username})` : ''),
            lastMessage: user.lastMessage
        }));
        const keyboard = getChatsPanelKeyboard(chats, page);
        try {
            await ctx.editMessageText('👥 Панель управління чатами\n\nВиберіть користувача для перегляду історії повідомлень:', keyboard);
        } catch (error) {
            if (!error.message.includes('message is not modified')) {
                console.error('Помилка при оновленні панелі чатів:', error);
            }
        }
    } catch (error) {
        logger.error('Помилка оновлення панелі', { message: error.message, stack: error.stack });
    }
    await ctx.answerCbQuery();
};

const handleViewChat = (databaseService) => async (ctx) => {
    const chatId = parseInt(ctx.match[1], 10);
    
    try {
        // Отримуємо повідомлення з бази даних
        const messages = await databaseService.getUserMessages(chatId, 10);
        const users = await databaseService.getUsers();
        const chatInfo = users.find(user => user.telegramId === chatId);

        if (!chatInfo) {
            await ctx.answerCbQuery('❗️ Користувача не знайдено.');
            return;
        }
        const senderName = chatInfo.firstName + (chatInfo.lastName ? ` ${chatInfo.lastName}` : '') + (chatInfo.username ? ` (@${chatInfo.username})` : '');
        let response = `📜 Історія повідомлень користувача: *${senderName}*\n\n`;
        if (messages.length === 0) {
            response += '_Повідомлень не знайдено._';
        } else {
            for (const msg of messages) {
                const date = new Date(msg.date).toLocaleString('uk-UA');
                let text = msg.text || msg.caption || '[Медіа]';
                if (text.length > 40) text = text.substring(0, 37) + '...';
                const messageStatus = msg.isDeleted ? '🗑️' : (msg.isEdited ? '✏️' : '');
                response += `*${date}* ${messageStatus}\n💬 ${text}\n\n`;
            }
        }
        const keyboard = getChatViewKeyboard(chatId, 0);
        await ctx.editMessageText(response, { ...keyboard, parse_mode: 'Markdown' });
        await ctx.answerCbQuery();
    } catch (error) {
        logger.error('Помилка перегляду чату', error);
        await ctx.answerCbQuery('❗️ Помилка при завантаженні повідомлень.');
    }
};

const handleBackToChats = (databaseService) => async (ctx) => {
    const page = parseInt(ctx.match[1], 10);
    
    try {
        const users = await databaseService.getUsers();
        const chats = users.map(user => ({
            id: user.telegramId,
            title: user.firstName + (user.lastName ? ` ${user.lastName}` : ''),
            count: user.messageCount,
            senderName: user.firstName + (user.lastName ? ` ${user.lastName}` : '') + (user.username ? ` (@${user.username})` : ''),
            lastMessage: user.lastMessage
        }));
        const keyboard = getChatsPanelKeyboard(chats, page);
        await ctx.editMessageText('👥 Панель управління чатами\n\nВиберіть користувача для перегляду історії повідомлень:', keyboard);
    } catch (error) {
        logger.error('Помилка повернення до панелі', error);
    }
    await ctx.answerCbQuery();
};

const handleClosePanel = async (ctx) => {
  try {
    await ctx.deleteMessage();
  } catch (error) {
    await ctx.answerCbQuery('❗️ Не вдалося закрити панель. Можливо, у мене немає прав на видалення повідомлень.');
  }
  await ctx.answerCbQuery();
};

module.exports = {
  handleStart,
  handleAuth,
  handleMenu,
  handleInstructionCallback,
  handleStats,
  handleTest,
  handlePanel,
  handleChatsPage,
  handleViewChat,
  handleBackToChats,
  handleClosePanel,
};
