# Telegram Bot Integration Guide

This guide explains how to integrate your existing Google Apps Script Telegram Bot with the new React web app.

## Architecture

\`\`\`
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│  Telegram Bot   │ ─────>  │  Web App API     │ ─────>  │  Google Sheets  │
│  (Apps Script)  │ <─────  │  (Next.js)       │ <─────  │                 │
└─────────────────┘         └──────────────────┘         └─────────────────┘
        │                            ▲
        │                            │
        └────────> Direct queries    │
                   for bot commands  │
                                     │
                          ┌──────────┴──────────┐
                          │   Users via Web     │
                          │   (React Form)      │
                          └─────────────────────┘
\`\`\`

## Integration Steps

### Step 1: Deploy Your Web App

1. Push your code to GitHub
2. Deploy to Vercel
3. Add environment variables in Vercel dashboard:
   \`\`\`
   GOOGLE_SHEETS_ID=your_spreadsheet_id
   GOOGLE_API_KEY=your_api_key
   \`\`\`
4. Get your deployment URL (e.g., `https://your-app.vercel.app`)

### Step 2: Update Your Telegram Bot

Replace the data fetching functions in your Google Apps Script bot:

**Old Code (Direct Sheet Access):**
\`\`\`javascript
function getBranchDataFromSheet(branchCode) {
  const sheet = getTelegramSheet();
  const data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  // ... parse data ...
}
\`\`\`

**New Code (API Access):**
\`\`\`javascript
const WEB_APP_URL = "https://your-app.vercel.app";

function getBranchDataFromSheet(branchCode) {
  const url = `${WEB_APP_URL}/api/save-kpi?branch=${branchCode}`;
  const response = UrlFetchApp.fetch(url);
  const result = JSON.parse(response.getContentText());
  return result.success ? result.data : null;
}
\`\`\`

### Step 3: Update Configuration

In your bot's `GLOBAL_CONFIG`, keep the same branch list and settings. Only the data fetching methods change.

### Step 4: Test Integration

1. Test single branch query:
   \`\`\`
   /a BAN
   \`\`\`

2. Test all branches:
   \`\`\`
   /a all
   \`\`\`

3. Test comparison:
   \`\`\`
   /compare BAN SVA
   \`\`\`

## API Endpoints

Your Telegram Bot can call these endpoints:

### GET /api/save-kpi?branch=CODE
Get data for a specific branch.

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "no": 1,
    "branch": "BAN",
    "et_days": 20,
    "total": 15,
    "percentage": 75,
    "week1": 3,
    "week2": 4,
    "week3": 4,
    "week4": 4,
    "week5": 0,
    "remark": "Good progress"
  }
}
\`\`\`

### GET /api/save-kpi?action=all
Get data for all branches.

**Response:**
\`\`\`json
{
  "success": true,
  "branches": [
    {
      "no": 1,
      "branch": "BAN",
      "et_days": 20,
      "total": 15,
      ...
    },
    ...
  ]
}
\`\`\`

## Benefits of This Architecture

1. **Single Source of Truth**: All data goes through the web app API
2. **Better Error Handling**: Centralized error handling and validation
3. **Easier Maintenance**: Update data logic in one place
4. **Scalability**: Can add more features without changing the bot
5. **Security**: API key management in Vercel environment variables

## Troubleshooting

### Bot can't reach API
- Check your Vercel deployment is live
- Verify the WEB_APP_URL is correct
- Check Google Apps Script has internet access

### Data not updating
- Verify Google Sheets API credentials are correct
- Check Vercel logs for errors
- Ensure spreadsheet structure matches expectations

### Permission errors
- Make sure Google Sheets is shared with the service account
- Verify API key has correct permissions
- Check if quotas are exceeded

## Migration Checklist

- [ ] Deploy web app to Vercel
- [ ] Add environment variables
- [ ] Test web form manually
- [ ] Update Telegram Bot code
- [ ] Test bot commands
- [ ] Monitor for 24 hours
- [ ] Remove old direct sheet access code

## Support

If you encounter issues:
1. Check Vercel deployment logs
2. Check Google Apps Script logs
3. Verify environment variables are set
4. Test API endpoints directly with Postman/curl
