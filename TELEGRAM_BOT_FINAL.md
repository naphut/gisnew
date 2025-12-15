# Telegram Bot Integration with Supabase

Your KPI web app is now connected to Supabase. Update your Telegram Bot to query data from the web API instead of Google Sheets.

## API Endpoints

Your deployed web app provides these endpoints for the Telegram bot:

### 1. Get Specific Branch Data
\`\`\`
GET https://your-app.vercel.app/api/telegram?branch=BAN
\`\`\`

Returns KPI report for a specific branch (BAN, SVA, KAM, etc.)

### 2. Get All Branches Summary
\`\`\`
GET https://your-app.vercel.app/api/telegram?action=all
\`\`\`

Returns summary for all branches

## Update Your Telegram Bot Code

Replace the Google Sheets functions in your Telegram bot with API calls:

\`\`\`javascript
// Add this function to your Telegram Bot code
function fetchFromWebAPI(endpoint) {
  const baseUrl = "https://your-app.vercel.app"; // Replace with your Vercel URL
  const url = baseUrl + endpoint;
  
  try {
    const response = UrlFetchApp.fetch(url, {
      method: "GET",
      muteHttpExceptions: true
    });
    
    const result = JSON.parse(response.getContentText());
    return result;
  } catch (error) {
    Logger.log("API Error: " + error.toString());
    return { success: false, message: "Cannot connect to web API" };
  }
}

// Update handleBranchStatsCommand function
function handleBranchStatsCommand(chatId, branchCode) {
  try {
    const result = fetchFromWebAPI("/api/telegram?branch=" + branchCode);
    
    if (result.success) {
      sendTelegramMessage(chatId, result.message, { parse_mode: "Markdown" });
    } else {
      sendTelegramMessage(chatId, result.message);
    }
  } catch (error) {
    sendTelegramMessage(chatId, "❌ Error: " + error.message);
  }
}

// Update handleAllBranchesCommand function
function handleAllBranchesCommand(chatId) {
  try {
    const result = fetchFromWebAPI("/api/telegram?action=all");
    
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

## Setup Steps

1. **Deploy Your Web App** (if not already deployed)
   \`\`\`bash
   vercel --prod
   \`\`\`

2. **Copy Your Vercel URL**
   - Example: `https://your-kpi-app.vercel.app`

3. **Update Bot Code**
   - Open your Google Apps Script for the Telegram bot
   - Replace the `baseUrl` in the code above with your actual Vercel URL
   - Add the `fetchFromWebAPI` function
   - Update `handleBranchStatsCommand` and `handleAllBranchesCommand`

4. **Test the Bot**
   - Send `/a BAN` to get BAN branch data
   - Send `/a all` to get all branches summary

## Bot Commands

All existing commands work the same:

- `/a BAN` - View BAN branch report
- `/a SVA` - View SVA branch report  
- `/a all` - View all branches summary
- `/compare BAN SVA` - Compare multiple branches
- `/help` - Show help

The bot now reads from Supabase via your web API, which means:
- Real-time data sync between web form and Telegram bot
- Users enter data on web, bot shows the data immediately
- Edit/delete from dashboard updates bot queries instantly

## Benefits

✅ No more Google Sheets sync issues
✅ Real-time data updates
✅ Better performance and reliability
✅ Data stored securely in Supabase
✅ Full CRUD operations (Create, Read, Update, Delete)
