# Google Sheets Setup Guide

Your web app now saves data directly to your Google Sheet using your existing Apps Script.

## Quick Setup

### 1. Update Your Apps Script

Copy the code from `scripts/google-apps-script-kpi.gs` into your Google Apps Script editor.

**Important:** This new code will work alongside your existing Telegram bot code.

### 2. Redeploy Your Web App

1. In Apps Script Editor, click **Deploy** → **Manage deployments**
2. Click the **Edit** (pencil) icon on your existing deployment
3. Under **Version**, select **New version**
4. Click **Deploy**
5. Copy the new deployment URL (it should be the same as before)

### 3. Set Environment Variable

In your `.env.local` file:

\`\`\`env
GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/AKfycbx2l90LkeL4ltrcNLeRSUIfZ_hyFkIWfSJqfDM6OIDnzJ0wL-x2bnIbvKVVhCD1jww8/exec
\`\`\`

### 4. Restart Your Dev Server

\`\`\`bash
# Stop the server (Ctrl+C)
# Then start again
npm run dev
\`\`\`

## How It Works

1. **Web form submits data** → Next.js API (`/api/save-kpi`)
2. **Next.js API forwards to** → Google Apps Script
3. **Apps Script writes to** → Your Google Sheet (KPI_Tracker tab)
4. **Telegram bot reads from** → Same Google Sheet

## Testing

1. Open your web app
2. Select a branch, week, and dates
3. Click save
4. Check your Google Sheet - you should see "OK" or "NO" in the corresponding cells
5. Check that the "Last Modified" column updates

## Troubleshooting

**Error: "Apps Script returned invalid JSON"**
- Make sure you redeployed your script with the new code
- Verify the deployment URL is correct in `.env.local`

**Data not appearing in sheet**
- Check the Apps Script logs: Script Editor → Executions
- Make sure the sheet name is "KPI_Tracker"
- Verify branch names match exactly (including Khmer text)

**Telegram bot stopped working**
- Don't worry! The new code preserves Telegram bot functionality
- The script now handles both web app and bot requests

## Your Sheet Structure

The script expects your sheet to have:
- Row 3: Day numbers (1, 2, 3, ... 31)
- Row 4: Date details (01/12 MON, etc.)
- Row 5+: Branch data
- Column 1: Branch names
- Last column: Last Modified timestamp
