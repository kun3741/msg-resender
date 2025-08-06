const { Markup } = require('telegraf');

const getActivationKeyboard = () => {
  return Markup.inlineKeyboard([
    [Markup.button.callback('📚Інструкція', 'instruction')]
  ]);
};

const getSecondKeyboard = () => {
  return Markup.keyboard([
    ['🎁Меню', '📊Панель']
  ]).resize();
};

const getChatsPanelKeyboard = (chats, page = 0, pageSize = 8) => {
    const paginatedChats = chats.slice(page * pageSize, (page + 1) * pageSize);

    const buttons = paginatedChats.map(chat => {
        const title = chat.title.length > 20 ? `${chat.title.substring(0, 17)}...` : chat.title;
        const senderName = chat.senderName ? (chat.senderName.length > 15 ? `${chat.senderName.substring(0, 12)}...` : chat.senderName) : 'Невідом.';
        return [Markup.button.callback(`👤 ${senderName} | ${title} (${chat.count})`, `view_chat_${chat.id}`)];
    });

    const navigation = [];
    if (page > 0) {
        navigation.push(Markup.button.callback('⬅️', `chats_page_${page - 1}`));
    }
    if ((page + 1) * pageSize < chats.length) {
        navigation.push(Markup.button.callback('➡️', `chats_page_${page + 1}`));
    }

    if (navigation.length > 0) {
        buttons.push(navigation);
    }
    
    buttons.push([Markup.button.callback('🔄 Оновити', 'refresh_chats_0')]);
    buttons.push([Markup.button.callback('❌ Закрити', 'close_panel')]);


    return Markup.inlineKeyboard(buttons);
};

const getChatViewKeyboard = (chatId, page = 0) => {
    return Markup.inlineKeyboard([
        [Markup.button.callback('⬅️ До списку чатів', `back_to_chats_${page}`)]
    ]);
};

module.exports = {
  getActivationKeyboard,
  getSecondKeyboard,
  getChatsPanelKeyboard,
  getChatViewKeyboard,
};