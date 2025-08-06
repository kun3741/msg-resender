# Telegram Message Forwarder Bot

A simple Telegram bot for automatically forwarding messages from a business account to a specified chat.

## Features

- 🔄 **Message Forwarding**: Automatically forwards all messages from the connected business account to the specified chat
- ✏️ **Edit Tracking**: Notifications about message edits with display of old and new content
- 🗑️ **Delete Tracking**: Notifications about message deletions with time and ID indication
- 💬 **Support for All Message Types**: Text, photos, videos, documents, voice messages, stickers, audio
- 👤 **Sender Display**: All messages contain information about who sent them (with @username)
- 💾 **MongoDB Database**: Reliable storage of all users and messages
- 👥 **Admin Panel**: Interactive panel for viewing users and their messages (admin only)
- 📝 **Logging**: Detailed logging of all operations
- ⚡ **Simplicity**: Minimal setup, maximum efficiency

## Installation

1. Clone the repository:
```bash
git clone https://github.com/kun3741/msg-resender/
cd telegram-bot
```

2. Install dependencies:
```bash
npm install
```

3. Configure the `.env` file:
```env
BOT_TOKEN=your_bot_token_from_BotFather
TARGET_CHAT_ID=chat_id_for_message_forwarding
MONGODB_URI=mongodb://localhost:27017/telegram-bot
```

4. Install and start MongoDB:
   - Follow the instructions in the `MONGODB_SETUP.md` file
   - Or use Docker: `docker run --name telegram-bot-mongo -p 27017:27017 -d mongo:latest`

## Running

### Normal startup:
```bash
npm start
```

### Development mode (with auto-restart):
```bash
npm run dev
```

## Configuration

### Getting Bot Token
1. Write to @BotFather in Telegram
2. Create a new bot with the `/newbot` command
3. Copy the received token to the `.env` file

### Getting Chat ID
1. Write to @userinfobot in Telegram to get your ID
2. Or create a group and add @userinfobot there to get the group ID
3. Copy the needed ID to the `.env` file

### Connecting to Business Account
1. Open Telegram settings
2. Find the "Telegram for Business" section
3. Select "Chat Bots"
4. Add your bot by username

## Supported Events

✅ **New Messages** - automatic forwarding
✅ **Text Messages** - with formatting
✅ **Photos** - with captions
✅ **Videos** - with captions
✅ **Documents** - any files
✅ **Voice Messages**
✅ **Audio Files**
✅ **Stickers**
✅ **Message Editing** - notifications with new content
✅ **Message Deletion** - notifications with deletion time
✅ **Any Other Types** - via forward

## Project Structure

```
src/
├── app.js              # Main application file
├── config/
│   └── index.js        # Configuration
├── handlers/
│   ├── business.js     # Business message handler (MAIN)
│   └── commands.js     # Command handlers
├── keyboards/
│   └── index.js        # Bot keyboards
└── utils/
    └── logger.js       # Logging system
```

## Bot Commands

- `/start` - Bot startup and greeting
- `/auth` - Instructions for connecting to business account
- `/stats` - Database statistics (users, messages, types)
- `/test` - Testing connection with target chat
- `🎁Menu` - Main menu with information
- `📊Panel` - User management panel (admin only)

## Admin Panel

The admin panel is only available to the user with ID = `TARGET_CHAT_ID`.

Panel functions:
- 👥 View list of all users with message count
- 📜 View message history for each user
- 🔍 Display message status (edited/deleted)
- 📊 Statistics for each user

## Logging

All operations are logged to the `logs/` folder:
- Successful message forwards
- Processing errors
- Information about received message types

## Security

⚠️ **IMPORTANT**: 
- Never publish the bot token in public access
- Keep the `.env` file secure
- Make sure TARGET_CHAT_ID points to the correct chat

## License

MIT License
