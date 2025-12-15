# Telegram Bot Integration with Supabase

Your KPI system now uses Supabase as the database. The Telegram bot can query data through the web API.

## API Endpoints for Telegram Bot

### 1. Get Specific Branch Data

\`\`\`bash
GET https://your-app.vercel.app/api/telegram?branch=BAN
\`\`\`

Returns formatted KPI report for branch BAN (or any branch code).

### 2. Get All Branches Summary

\`\`\`bash
GET https://your-app.vercel.app/api/telegram?action=all
\`\`\`

Returns summary of all branches.

## Update Your Telegram Bot Code

Replace the Google Apps Script integration with API calls to your web app:

\`\`\`javascript
// In your Google Apps Script telegram bot
function handleBranchStatsCommand(chatId, branchCode) {
  try {
    const apiUrl = "https://your-app.vercel.app/api/telegram";
    
    const response = UrlFetchApp.fetch(`${apiUrl}?branch=${branchCode}`);
    const result = JSON.parse(response.getContentText());
    
    if (result.success) {
      sendTelegramMessage(chatId, result.message, { parse_mode: "Markdown" });
    } else {
      sendTelegramMessage(chatId, result.message);
    }
  } catch (error) {
    sendTelegramMessage(chatId, "❌ Error: " + error.message);
  }
}

function handleAllBranchesCommand(chatId) {
  try {
    const apiUrl = "https://your-app.vercel.app/api/telegram";
    
    const response = UrlFetchApp.fetch(`${apiUrl}?action=all`);
    const result = JSON.parse(response.getContentText());
    
    if (result.success) {
      sendTelegramMessage(chatId, result.message, { parse_mode: "Markdown" });
    } else {
      sendTelegramMessage(chatId, result.message);
    }
  } catch (error) {
    sendTelegramMessage(chatId, "❌ Error: " + error.message);
  }
}
\`\`\`

## Testing

1. Deploy your app to Vercel
2. Test the API endpoints in browser:
   - `/api/telegram?branch=BAN`
   - `/api/telegram?action=all`
3. Update your Telegram bot with the new API URL
4. Test bot commands: `/a BAN`, `/a all`

## Benefits of Supabase

- Real-time data
- No deployment hassles with Google Apps Script
- Row Level Security for data protection
- Easy to query and filter
- Automatic backups
- Better performance

Your Telegram bot will now fetch real-time data directly from Supabase through your Next.js API!
