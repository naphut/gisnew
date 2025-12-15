# Telegram Bot Setup Guide

Complete guide to connect your Telegram bot to the KPI web app using Supabase.

## Prerequisites

- Bot Token: `8398715294:AAFeQaySMYU985dEQ08LdR8Ny3YleNZPrL4`
- Web App deployed on Vercel
- Supabase database with `kpi_data` table

## Step 1: Deploy Your Web App

If you haven't deployed yet:

\`\`\`bash
vercel --prod
\`\`\`

Copy your deployment URL (e.g., `https://your-kpi-app.vercel.app`)

## Step 2: Setup Google Apps Script for Telegram Bot

1. **Open Google Apps Script**
   - Go to https://script.google.com
   - Click "New Project"

2. **Copy the Bot Code**
   - Open the file `scripts/telegram-bot-complete.gs`
   - Copy all the code
   - Paste it into your Google Apps Script editor

3. **Update Configuration**
   - Find this line in the code:
     \`\`\`javascript
     const WEB_APP_URL = "https://your-app.vercel.app";
     \`\`\`
   - Replace with your actual Vercel URL:
     \`\`\`javascript
     const WEB_APP_URL = "https://your-kpi-app.vercel.app";
     \`\`\`

4. **Save the Project**
   - Click the disk icon or press Ctrl+S
   - Name it "KPI Telegram Bot"

## Step 3: Deploy as Web App

1. **Click "Deploy" → "New deployment"**

2. **Configure deployment:**
   - Type: "Web app"
   - Description: "KPI Telegram Bot v1"
   - Execute as: "Me"
   - Who has access: "Anyone"

3. **Click "Deploy"**

4. **Authorize the script:**
   - Click "Authorize access"
   - Choose your Google account
   - Click "Advanced" → "Go to KPI Telegram Bot (unsafe)"
   - Click "Allow"

5. **Copy the Web App URL**
   - It looks like: `https://script.google.com/macros/s/AKfycby.../exec`

## Step 4: Set Telegram Webhook

1. **In Google Apps Script, click "Run" → select `setWebhook`**

2. **Check the execution log:**
   - Click "Execution log" (bottom of screen)
   - You should see: "✅ Webhook set successfully!"

3. **Or manually set webhook via browser:**
   - Replace `YOUR_BOT_TOKEN` and `YOUR_WEB_APP_URL` in this URL:
   \`\`\`
   https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook?url=YOUR_WEB_APP_URL
   \`\`\`
   - Visit the URL in your browser
   - You should see: `{"ok":true,"result":true,...}`

## Step 5: Test Your Bot

Open Telegram and send these commands to your bot:

1. **Start the bot:**
   \`\`\`
   /start
   \`\`\`
   You should see a welcome message

2. **Get help:**
   \`\`\`
   /help
   \`\`\`
   Shows all available commands

3. **View specific branch:**
   \`\`\`
   /a BAN
   \`\`\`
   Shows KPI data for BAN branch

4. **View all branches:**
   \`\`\`
   /a all
   \`\`\`
   Shows summary for all branches

5. **Compare branches:**
   \`\`\`
   /compare BAN SVA KAM
   \`\`\`
   Compares multiple branches

## Available Commands

| Command | Description | Example |
|---------|-------------|---------|
| `/start` | Show welcome message | `/start` |
| `/help` | Show all commands | `/help` |
| `/a [BRANCH]` | View branch report | `/a BAN` |
| `/a all` | View all branches | `/a all` |
| `/compare [BRANCHES]` | Compare branches | `/compare BAN SVA` |

## Supported Branch Codes

\`\`\`
BAN, BAT, CHA, CHH, KAM, KAN, KANZ1, KOH, KRA,
MON, ODD, PRE, PNP, PNPZ1, PNPZ2, PRH, PUR,
ROT, SIE, SIH, SPE, STU, SVA, TAK, THO
\`\`\`

## Data Flow

\`\`\`
User enters data on Web Form
        ↓
Saved to Supabase
        ↓
User sends /a BAN to Telegram Bot
        ↓
Bot calls Web API: /api/telegram?branch=BAN
        ↓
API queries Supabase
        ↓
Returns formatted report to bot
        ↓
Bot sends message to user
\`\`\`

## Troubleshooting

### Bot doesn't respond

1. **Check webhook status:**
   - Run `getWebhookInfo()` in Google Apps Script
   - Check if URL is correct and pending_update_count is 0

2. **Reset webhook:**
   - Run `deleteWebhook()` in Google Apps Script
   - Run `setWebhook()` again

3. **Check web app URL:**
   - Make sure `WEB_APP_URL` in the code matches your Vercel deployment
   - URL should end with your domain (not /exec)

### Bot says "Cannot connect to web API"

1. **Check Vercel deployment:**
   - Visit your Vercel URL in browser
   - Should show the KPI form

2. **Test API endpoint manually:**
   \`\`\`
   https://your-app.vercel.app/api/telegram?branch=BAN
   \`\`\`
   Should return JSON with KPI data

3. **Check environment variables:**
   - Make sure Supabase environment variables are set in Vercel
   - Redeploy if you added variables

### Bot returns "No data found"

1. **Check if data exists in Supabase:**
   - Go to Supabase dashboard
   - Open `kpi_data` table
   - Verify there are records for the current month/year

2. **Test via web form:**
   - Enter some test data using the web form
   - Try querying again with Telegram bot

## Updates

To update your bot:

1. Edit the code in Google Apps Script
2. Save the changes (Ctrl+S)
3. Click "Deploy" → "Manage deployments"
4. Click the pencil icon next to your deployment
5. Change version to "New version"
6. Click "Deploy"

Changes take effect immediately - no need to reset webhook!

## Security Notes

- Bot token is embedded in the script (safe because it's in your Google account)
- Web API endpoints are public (anyone can query data)
- To add authentication, see the OPTIONAL_AUTH.md guide
- For production, consider rate limiting on API routes

## Support

If you encounter issues:

1. Check the "Execution log" in Google Apps Script
2. Check Vercel deployment logs
3. Test API endpoints directly in browser
4. Verify Supabase connection and data

Your bot is now fully integrated with the web app and Supabase database!
