# Message Drainer Telegram Bot Setup Guide

This is a detailed guide for setting up and running a Telegram bot for intercepting messages from a business account, configuring an online MongoDB database, and deploying on the Railway platform.

## Table of Contents
1. [Preparation](#preparation)
2. [Creating Online MongoDB Atlas Database](#creating-online-mongodb-atlas-database)
3. [Bot Configuration](#bot-configuration)
4. [Running Bot Locally](#running-bot-locally)
5. [Deploying to Railway](#deploying-to-railway)
6. [Setting up Telegram Business Account](#setting-up-telegram-business-account)
7. [Troubleshooting](#troubleshooting)

## Preparation

### Requirements
- Node.js (version 14.x or higher)
- [Telegram](https://telegram.org) account
- Telegram bot token (obtained through [@BotFather](https://t.me/BotFather))
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account (for online database)
- [Railway](https://railway.app) account (for deployment)

### Getting Telegram Bot Token
1. Open Telegram and find [@BotFather](https://t.me/BotFather)
2. Send the `/newbot` command
3. Follow the instructions to create a bot (set name and username)
4. After creation, you'll receive a **token** - save it (looks like `123456789:ABCDefGhIJKlmNoPQRsTUVwxyZ`)
5. Also write down your chat ID with the bot - this will be `TARGET_CHAT_ID`

## Creating Online MongoDB Atlas Database

MongoDB Atlas provides a free tier cloud database that's perfect for small projects.

1. **Create MongoDB Atlas Account:**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Click "Try Free" and register

2. **Create Cluster:**
   - After logging in, click "Build a Cluster"
   - Select "Shared Clusters" option (free tier)
   - Choose cloud provider (AWS, Google Cloud, or Azure) and region (preferably closest to you)
   - Click "Create Cluster" (creation may take 1-3 minutes)

3. **Configure Database Access:**
   - In the left menu, select "Database Access"
   - Click "Add New Database User"
   - Create username and password (save them, you'll need them later)
   - Select "Read and Write to any database" permissions
   - Click "Add User"

4. **Configure Network Access:**
   - In the left menu, select "Network Access"
   - Click "Add IP Address"
   - For development, you can select "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

5. **Get Connection String:**
   - Return to your cluster and click "Connect"
   - Select "Connect your application"
   - Choose "Node.js" driver and version "4.1 or later"
   - Copy the connection string, it will look like:
     ```
     mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/myFirstDatabase?retryWrites=true&w=majority
     ```
   - Replace `<username>` and `<password>` with the data created earlier
   - Replace `myFirstDatabase` with `telegram-bot` or another desired database name

## Bot Configuration

1. **Clone the repository (if not done yet):**
   ```powershell
   git clone https://github.com/zelenka-dev/message-parser
   cd msg-drainer-tg/telegram-bot
   ```

2. **Install dependencies:**
   ```powershell
   npm install
   ```

3. **Create .env file in project root:**
   ```powershell
   New-Item .env -Type File
   ```

4. **Fill the .env file with the following data:**
   ```
   BOT_TOKEN=your_bot_token
   MONGO_URI=your_mongodb_connection_string
   TARGET_CHAT_ID=your_chat_id
   ```

## Running Bot Locally

After configuration, you can run the bot locally for testing:

```powershell
npm start
```

If everything is configured correctly, you'll see in the console:
```
🚀 Bot is running and ready to work!
📨 Messages will be forwarded to chat ID: [your ID]
✏️ Message editing tracking: enabled
🗑️ Message deletion tracking: enabled
👥 Admin panel: available to administrator
```

## Deploying to Railway

Railway is a convenient platform for hosting Node.js applications with GitHub integration and a free starter tier.

1. **Create Railway Account:**
   - Go to [Railway](https://railway.app)
   - Register using GitHub or another method

2. **Create New Project:**
   - On the dashboard, click "New Project"
   - Select "Deploy from GitHub repo"
   - Connect your GitHub account if not done yet
   - Select your bot repository

3. **Configure Environment Variables:**
   - In the project, go to "Variables" section
   - Add the following variables:
     - `BOT_TOKEN` = your Telegram bot token
     - `MONGO_URI` = your MongoDB connection string
     - `TARGET_CHAT_ID` = your chat ID
     - `NODE_ENV` = production

4. **Configure Startup Command:**
   - Go to "Settings" section
   - In "Start Command" field, enter: `npm start`
   - Make sure the working directory path is correctly specified (if bot is in a subfolder)

5. **Deploy:**
   - Railway will automatically deploy your application
   - You can track the process in "Deployments" section
   - After successful deployment, the bot will work in the cloud 24/7

## Setting up Telegram Business Account

For the bot to receive messages from the business account:

1. **Open Telegram settings** on mobile device
2. **Find "Telegram for Business" section**
3. **Select "Chat Bots" tab**
4. **Add your bot** by entering its username
5. **Confirm connection**

After this, all messages from your business account will be forwarded to the bot, and then to your specified chat.

## Troubleshooting

### Bot won't start
- Check bot token correctness
- Make sure MongoDB is accessible (check connection string)
- Check logs for errors: `npm start` will show errors in console

### Messages not forwarding
- Make sure bot is properly connected to business account
- Check that `TARGET_CHAT_ID` is specified correctly
- Try `/test` command to check connection

### MongoDB errors
- Check network settings in MongoDB Atlas (IP address must be allowed)
- Make sure username and password in connection string are correct
- Check that user has read and write permissions

### Railway deployment issues
- Check deployment logs in Railway interface
- Make sure all environment variables are set correctly
- Check that correct working directory path is specified

---

If you encounter other issues, write to Telegram support - @zelenkadev
