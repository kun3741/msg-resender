# MongoDB Setup for Telegram Bot

## Installing MongoDB

### Windows:
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Install MongoDB
3. Start MongoDB as a service or manually:
   ```
   mongod --dbpath C:\data\db
   ```

### Alternatively - Docker:
```bash
docker run --name telegram-bot-mongo -p 27017:27017 -d mongo:latest
```

## Connection

The bot will automatically connect to MongoDB at: `mongodb://localhost:27017/telegram-bot`

## Data Structure

### Users collection:
- telegramId - Telegram user ID
- username - @username
- firstName - First name
- lastName - Last name
- isPremium - Premium status
- languageCode - Language

### Messages collection:
- messageId - Message ID
- businessConnectionId - Business connection ID
- userId - Reference to user
- text - Message text
- messageType - Message type
- date - Date
- isEdited - Whether it was edited
- isDeleted - Whether it was deleted
- editHistory - Edit history

## Commands for verification

```bash
# Connect to MongoDB
mongo

# Switch to database
use telegram-bot

# View collections
show collections

# View users
db.users.find().pretty()

# View messages
db.messages.find().pretty()

# Statistics
db.users.count()
db.messages.count()
```
