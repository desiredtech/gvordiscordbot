# GVOR Bot — Setup Guide

## Requirements
- Node.js 18 or newer (https://nodejs.org)

## Setup

1. **Copy your bot token**
   - Go to https://discord.com/developers/applications
   - Select your application → Bot → copy the token

2. **Create your `.env` file**
   - Rename `.env.example` to `.env`
   - Paste your token inside:
     ```
     DISCORD_BOT_TOKEN=your_token_here
     ```

3. **Install dependencies**
   ```
   npm install
   ```

4. **Start the bot**
   ```
   npm start
   ```

## File structure
```
gvor-bot/
├── bot.js          ← main bot file
├── package.json
├── .env            ← your token goes here (create this)
├── .env.example    ← template
└── images/         ← all embed images (do not rename or move)
    ├── gvor-icon.png
    ├── info.png
    ├── affiliation.png
    ├── server-affiliations.png
    ├── mute-tip.png
    ├── generalsupport.png
    ├── staffreport.png
    └── civreport.png
```

## 24/7 Hosting (optional)
To keep the bot online permanently, install `pm2`:
```
npm install -g pm2
pm2 start bot.js --name gvor-bot
pm2 save
pm2 startup
```
