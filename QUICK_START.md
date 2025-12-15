# Quick Start Guide - KPI Daily Form

Get your KPI form running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Your existing Google Apps Script with KPI data
- Access to deploy Apps Script as Web App

## Step 1: Install (1 minute)

\`\`\`bash
# Clone the project
git clone <your-repo>
cd kpi-form

# Install dependencies
npm install
\`\`\`

## Step 2: Configure Apps Script (2 minutes)

### A. Update Your Apps Script

1. Open your existing Google Apps Script (the one with your Telegram bot)
2. Copy the code from `scripts/apps-script-integration.gs`
3. Paste it into your Apps Script project
4. Save (Ctrl+S or Cmd+S)

### B. Deploy as Web App

1. Click **Deploy** button (top right)
2. Click **New deployment**
3. Click gear icon ⚙️ > Select **Web app**
4. Configure:
   - **Description**: KPI Web App Integration
   - **Execute as**: Me (your email)
   - **Who has access**: Anyone
5. Click **Deploy**
6. Click **Copy** to copy the Web App URL
7. Click **Done**

The URL looks like:
\`\`\`
https://script.google.com/macros/s/AKfycbyXXXXXXXXXXXXXXXXXXXXXXXXXXXX/exec
\`\`\`

## Step 3: Configure Environment (30 seconds)

Create `.env.local` file in project root:

\`\`\`env
GOOGLE_APPS_SCRIPT_URL=paste_your_url_here
\`\`\`

Paste the URL you copied in Step 2B.

## Step 4: Run the App (30 seconds)

\`\`\`bash
npm run dev
\`\`\`

Open: http://localhost:3000

## Step 5: Test It! (1 minute)

1. Select branch: បន្ទាយមានជ័យ (BAN)
2. Select week: WEEK 01
3. Select status: OK
4. Click on a few calendar days
5. Click "រក្សាទុកទិន្នន័យ" button
6. Check your Google Sheet - data should be there!

## Next Steps

### Deploy to Vercel

\`\`\`bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Add environment variable in Vercel dashboard
\`\`\`

### Update Telegram Bot (Optional)

Your Telegram bot will continue to work as before. To make it faster, you can update it to use the web API instead of reading sheets directly.

See: [TELEGRAM_BOT_INTEGRATION.md](./TELEGRAM_BOT_INTEGRATION.md)

## Troubleshooting

### "GOOGLE_APPS_SCRIPT_URL not configured"

- Check `.env.local` file exists
- Verify the URL is correct
- Restart dev server: `Ctrl+C` then `npm run dev`

### "Apps Script error"

- Redeploy Apps Script with "Anyone" access
- Make sure you copied all the integration code
- Check Apps Script logs: View > Logs

### Data not saving

- Verify sheet name is "KPI_Tracker"
- Check Apps Script has permissions to edit the sheet
- Look at Apps Script execution logs

## Support

Need help? Check:
- [SETUP.md](./SETUP.md) - Full setup guide
- [TELEGRAM_BOT_INTEGRATION.md](./TELEGRAM_BOT_INTEGRATION.md) - Bot integration
- Browser console (F12) for errors
- Apps Script logs (View > Logs)

## Success! 🎉

Your KPI form is now running. Users can:
- Enter KPI data through the beautiful web interface
- View reports through your Telegram bot
- All data syncs to your Google Sheet automatically

Happy tracking! 📊
