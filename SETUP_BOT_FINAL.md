# Telegram Bot Setup - Complete Guide

## You Have:
- **Bot Token**: `8073523522:AAH6zsFyXGZ-5N_qkaIab2fKHgbNxJmVj5Q`
- **Google Apps Script URL**: `https://script.google.com/macros/s/AKfycbyqaWLYAzk2lxBAlD-vHW4oY7VkZ9VScqTPU2yF9BeAS9iU1S6oEQ8IN_CbVxFkBkSleQ/exec`
- **Google Sheet**: `https://docs.google.com/spreadsheets/d/1FxUHNYS7sITD3NHaeMS6XDB9XXV1dlRPeQclOSBIff0/edit?gid=0#gid=0`

## Step 1: Add Code to Google Apps Script

1. Open your Google Apps Script: `https://script.google.com/macros/s/AKfycbyqaWLYAzk2lxBAlD-vHW4oY7VkZ9VScqTPU2yF9BeAS9iU1S6oEQ8IN_CbVxFkBkSleQ/exec`
2. Delete the existing `myFunction()` code
3. Copy the entire `telegram-bot-final-complete.gs` code from this project
4. Paste it into your `Code.gs` file
5. **IMPORTANT**: Update line 5:
   \`\`\`js
   const WEB_APP_URL = "https://YOUR_VERCEL_URL.vercel.app"; // Replace with your actual Vercel URL
   \`\`\`

## Step 2: Deploy as Web App

1. Click **Deploy** button (top right)
2. Select **New Deployment** > Gear icon > Web app
3. Configuration:
   - Execute as: Your Google account
   - Who has access: Anyone
4. Click **Deploy**
5. Copy the new deployment URL

## Step 3: Set Webhook

1. In Google Apps Script editor, select `setWebhook` from the function dropdown (top middle)
2. Click **Run** button
3. Check the **Execution log** to confirm: "✅ Webhook set successfully!"

## Step 4: Test the Bot

1. Open Telegram and search for your bot (use the bot name you created with BotFather)
2. Send `/start` - you should get a welcome message
3. Send `/a BAN` - you should see BAN branch data
4. Send `/a all` - you should see all branches summary
5. Send `/compare BAN SVA` - you should see comparison

## Troubleshooting

**Error: "API key not valid"**
- Make sure you updated `WEB_APP_URL` with your actual Vercel deployment URL

**Error: "Webhook connection failed"**
- Ensure your Apps Script is deployed as a Web App with "Anyone" access
- Check that the webhook URL is correct

**Error: "No data found"**
- Make sure your React web app is deployed and running on Vercel
- Check that the `/api/telegram` endpoint is working
- Verify branch names are in UPPERCASE (BAN, SVA, etc.)

## Bot Commands

| Command | Example | Description |
|---------|---------|-------------|
| `/a [code]` | `/a BAN` | View specific branch KPI |
| `/a all` | `/a all` | View all branches summary |
| `/compare` | `/compare BAN SVA KAM` | Compare multiple branches |
| `/help` | `/help` | View all available commands |
| `/start` | `/start` | Welcome message |

## Next Steps

1. Deploy your React web app to Vercel
2. Update `WEB_APP_URL` in the script with your Vercel URL
3. Run `setWebhook()` again
4. Test all commands with the bot
