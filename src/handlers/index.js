const { 
  handleBusinessMessage,
  handleEditedBusinessMessage,
  handleDeletedBusinessMessage
} = require('./business');

const registerHandlers = (bot, databaseService) => {
  const { 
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
  } = require('./commands');

  // Обробники команд
  bot.command('start', handleStart);
  bot.command('auth', handleAuth);
  bot.command('stats', handleStats(databaseService));
  bot.command('test', handleTest);
  bot.hears('🎁Меню', handleMenu);
  bot.hears('📊Панель', handlePanel(databaseService));

  // Обробник callback для інструкції
  bot.action('instruction', handleInstructionCallback);

  // Обробники для панелі управління
  bot.action(/chats_page_(\d+)/, handleChatsPage(databaseService));
  bot.action(/refresh_chats_(\d+)/, handleChatsPage(databaseService));
  bot.action(/view_chat_(\d+)/, handleViewChat(databaseService));
  bot.action(/back_to_chats_(\d+)/, handleBackToChats(databaseService));
  bot.action('close_panel', handleClosePanel);

  // Обробники бізнес-подій
  bot.on('business_message', handleBusinessMessage(databaseService));
  bot.on('edited_business_message', handleEditedBusinessMessage(databaseService));
  bot.on('deleted_business_message', handleDeletedBusinessMessage(databaseService));
};

module.exports = registerHandlers;
