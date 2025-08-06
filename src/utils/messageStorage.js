// Просте сховище повідомлень у пам'яті для відстеження змін
class MessageStorage {
  constructor() {
    this.messages = new Map();
    this.MAX_MESSAGES = 1000; // Максимальна кількість зберіганих повідомлень
    this.EVICTION_COUNT = 100; // Кількість видаляємих старих повідомлень при переповненні
  }
  // Зберегти повідомлення
  saveMessage(messageId, messageData) {
    if (this.messages.size >= this.MAX_MESSAGES) {
      // Видаляємо найстаріші повідомлення, щоб звільнити місце
      const oldestKeys = Array.from(this.messages.keys()).slice(0, this.EVICTION_COUNT);
      oldestKeys.forEach(key => this.messages.delete(key));
      console.log(`Сховище очищено від ${this.EVICTION_COUNT} старих повідомлень.`);
    }
    
    // Зберігаємо повну інформацію про повідомлення включаючи дані чату
    this.messages.set(messageId, {
      ...messageData, // Зберігаємо всі оригінальні дані
      text: messageData.text || '[Медіа-повідомлення]',
      caption: messageData.caption || null,
      date: messageData.date,
      type: this.getMessageType(messageData),
      savedAt: Date.now(),
      // Додаємо інформацію про відправника для відображення в панелі
      senderName: messageData.from ? 
        (messageData.from.first_name + (messageData.from.last_name ? ` ${messageData.from.last_name}` : '') + 
         (messageData.from.username ? ` (@${messageData.from.username})` : '')) : 'Невідомий',
      chatTitle: messageData.chat ? 
        (messageData.chat.title || messageData.chat.first_name || messageData.chat.username || `Chat ${messageData.chat.id}`) : 'Невідомий чат'
    });
    console.log(`Повідомлення ${messageId} збережено. Всього повідомлень: ${this.messages.size}`);
    
    // Очищаємо старі повідомлення (старіше 24 годин)
    this.cleanOldMessages();
  }

  // Отримати збережене повідомлення
  getMessage(messageId) {
    return this.messages.get(messageId);
  }

  // Видалити повідомлення
  deleteMessage(messageId) {
    this.messages.delete(messageId);
    console.log(`Повідомлення ${messageId} видалено зі сховища.`);
  }

  // Визначити тип повідомлення
  getMessageType(messageData) {
    if (messageData.text) return 'text';
    if (messageData.photo) return 'photo';
    if (messageData.video) return 'video';
    if (messageData.document) return 'document';
    if (messageData.voice) return 'voice';
    if (messageData.audio) return 'audio';
    if (messageData.sticker) return 'sticker';
    return 'other';
  }

  // Очищення старих повідомлень (старіше 24 годин)
  cleanOldMessages() {
    const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
    for (const [messageId, data] of this.messages.entries()) {
      if (data.savedAt < oneDayAgo) {
        this.messages.delete(messageId);
      }
    }
  }

  // Отримати статистику
  getStats() {
    return {
      totalMessages: this.messages.size,
      messageTypes: this.getMessageTypeCounts()
    };
  }

  getMessageTypeCounts() {
    const counts = {};
    for (const data of this.messages.values()) {
      counts[data.type] = (counts[data.type] || 0) + 1;
    }
    return counts;
  }
  // Нові функції для відстеження чатів
  getChats() {
    const chats = new Map();
    for (const message of this.messages.values()) {
      if (message.chat) {
        const chatId = message.chat.id;
        if (!chats.has(chatId)) {
          chats.set(chatId, {
            id: chatId,
            title: message.chatTitle || message.chat.title || message.chat.first_name || message.chat.username || `Chat ${chatId}`,
            count: 0,
            lastMessage: message.date,
            senderName: message.senderName || 'Невідомий'
          });
        }
        const chat = chats.get(chatId);
        chat.count++;
        if (message.date > chat.lastMessage) {
          chat.lastMessage = message.date;
          chat.senderName = message.senderName || 'Невідомий';
        }
      }
    }
    return Array.from(chats.values()).sort((a, b) => b.lastMessage - a.lastMessage);
  }

  getMessagesByChat(chatId) {
    const messages = [];
    for (const message of this.messages.values()) {
      if (message.chat && message.chat.id === chatId) {
        messages.push(message);
      }
    }
    return messages.sort((a, b) => b.date - a.date);
  }
}

module.exports = new MessageStorage();
