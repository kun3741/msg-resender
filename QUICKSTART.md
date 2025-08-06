# Quick Start

## 1. Configure .env file

Make sure the `.env` file contains correct data:

```env
BOT_TOKEN=your_token_from_BotFather
TARGET_CHAT_ID=chat_id_for_forwarding
```

## 2. Test Run

To check bot operation, run:

```bash
npm start
```

If everything is configured correctly, you'll see:
```
🚀 Bot is running and ready to work!
📨 Messages will be forwarded to chat ID: [your_id]
✏️ Message editing tracking: enabled
🗑️ Message deletion tracking: enabled
```

## 3. Test Commands

1. Find your bot in Telegram
2. Send `/start` command
3. Check button and command functionality

## 4. Connect to Business Account

1. In Telegram settings, find "Telegram for Business"
2. Select "Chat Bots"
3. Add your bot

## 5. Test Forwarding

After connecting to the business account, any messages sent to the business chat should automatically be forwarded to the specified TARGET_CHAT_ID.

## Tracked Event Types

- ✅ **New Messages** - content forwarding
- ✅ **Text Messages**
- ✅ **Photos**
- ✅ **Videos**
- ✅ **Documents**
- ✅ **Voice Messages**
- ✅ **Stickers**
- ✅ **Audio**
- ✅ **Message Editing** - change notifications
- ✅ **Message Deletion** - deletion notifications

## Possible Issues

- **Bot not responding**: Check token in .env
- **Startup errors**: Make sure all dependencies are installed (`npm install`)
- **Messages not forwarding**: Check TARGET_CHAT_ID and bot permissions
