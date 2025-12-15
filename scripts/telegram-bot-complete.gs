// ==================== CONFIGURATION ====================
const BOT_TOKEN = "8073523522:AAH6zsFyXGZ-5N_qkaIab2fKHgbNxJmVj5Q";
const WEB_APP_URL = "https://your-vercel-app.vercel.app"; // REPLACE WITH YOUR VERCEL URL
const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyqaWLYAzk2lxBAlD-vHW4oY7VkZ9VScqTPU2yF9BeAS9iU1S6oEQ8IN_CbVxFkBkSleQ/exec";
const GOOGLE_SHEETS_ID = "1FxUHNYS7sITD3NHaeMS6XDB9XXV1dlRPeQclOSBIff0";

const GLOBAL_CONFIG = {
  TELEGRAM_BOT: {
    TIMEZONE: "Asia/Phnom_Penh",
    PROVINCE_LIST: [
      "BAN", "BAT", "CHA", "CHH", "KAM", "KAN", "KANZ1", "KOH", "KRA", 
      "MON", "ODD", "PRE", "PNP", "PNPZ1", "PNPZ2", "PRH", "PUR",
      "ROT", "SIE", "SIH", "SPE", "STU", "SVA", "TAK", "THO"
    ]
  }
};

// ==================== MAIN FUNCTIONS ====================
function doPost(e) {
  try {
    const update = JSON.parse(e.postData.contents);
    
    if (update.message) {
      handleMessage(update.message);
    } else if (update.callback_query) {
      handleCallbackQuery(update.callback_query);
    }
  } catch (error) {
    Logger.log("Error in doPost: " + error.toString());
    
    try {
      if (e.postData && e.postData.contents) {
        const update = JSON.parse(e.postData.contents);
        if (update.message && update.message.chat) {
          const errorMessage = "⚠️ Bot Error: " + error.message + 
                              "\n\nPlease contact admin or try again later.";
          sendTelegramMessage(update.message.chat.id, errorMessage);
        }
      }
    } catch (notifyError) {
      Logger.log("Failed to notify user of error: " + notifyError.toString());
    }
  }
}

function doGet(e) {
  try {
    const lastUpdate = new Date().toLocaleString('en-US', { 
      timeZone: GLOBAL_CONFIG.TELEGRAM_BOT.TIMEZONE 
    });
    
    return ContentService.createTextOutput(
      `🤖 Telegram Bot Status: Active\n` +
      `📊 Data Source: Web API (Supabase)\n` +
      `🕐 Last Update: ${lastUpdate}\n` +
      `🌍 Timezone: ${GLOBAL_CONFIG.TELEGRAM_BOT.TIMEZONE}\n\n` +
      `✅ Bot is running correctly!`
    ).setMimeType(ContentService.MimeType.TEXT);
  } catch (error) {
    return ContentService.createTextOutput("Bot Status: Error - " + error.message);
  }
}

// ==================== MESSAGE HANDLING ====================
function handleMessage(message) {
  const chatId = message.chat.id;
  const userId = message.from.id;
  const text = message.text || "";
  
  if (text.startsWith("/")) {
    handleCommand(chatId, userId, text);
  } else if (text.includes("province") || text.includes("ខេត្ត") || text.includes("branch")) {
    handleNaturalLanguageQuery(chatId, text);
  } else {
    const quickHelp = "❓ I don't understand. Try:\n" +
                     "`/a BAN` - View BAN branch\n" +
                     "`/a all` - View all branches";
    sendTelegramMessage(chatId, quickHelp, { parse_mode: "Markdown" });
  }
}

function handleCommand(chatId, userId, text) {
  const parts = text.split(" ");
  const command = parts[0].toLowerCase();
  const args = parts.slice(1).join(" ");
  
  switch (command) {
    case "/start":
      sendWelcomeMessage(chatId);
      break;
      
    case "/help":
      sendTelegramHelpMessage(chatId);
      break;
      
    case "/a":
    case "/p":
    case "/province":
    case "/branch":
      handleACommand(chatId, args);
      break;
      
    case "/compare":
      handleCompareCommand(chatId, args);
      break;
      
    default:
      sendUnknownCommandMessage(chatId, command);
  }
}

function handleACommand(chatId, args) {
  const arg = args.trim().toUpperCase();
  
  if (!arg) {
    sendTelegramMessage(chatId, "📝 *Usage:*\n\n`/a BAN` - View BAN branch data\n`/a all` - View all branches", 
      { parse_mode: "Markdown" });
    return;
  }
  
  if (arg === "ALL") {
    handleAllBranchesCommand(chatId);
  } else if (arg === "HELP") {
    sendTelegramHelpMessage(chatId);
  } else {
    handleBranchStatsCommand(chatId, arg);
  }
}

function handleNaturalLanguageQuery(chatId, text) {
  const words = text.toUpperCase().split(" ");
  const branchCode = words.find(word => 
    GLOBAL_CONFIG.TELEGRAM_BOT.PROVINCE_LIST.includes(word)
  );
  
  if (branchCode) {
    handleBranchStatsCommand(chatId, branchCode);
  } else {
    sendTelegramMessage(chatId, "🔍 I didn't find a branch in your message. Try: `/a [branch code]`", 
      { parse_mode: "Markdown" });
  }
}

// ==================== WEB API FUNCTIONS ====================
function fetchFromWebAPI(endpoint) {
  const url = WEB_APP_URL + endpoint;
  
  try {
    const response = UrlFetchApp.fetch(url, {
      method: "GET",
      muteHttpExceptions: true
    });
    
    const statusCode = response.getResponseCode();
    const content = response.getContentText();
    
    if (statusCode !== 200) {
      Logger.log("API Error - Status: " + statusCode + ", Response: " + content);
      return { 
        success: false, 
        message: "❌ Cannot connect to web API (Status: " + statusCode + ")" 
      };
    }
    
    const result = JSON.parse(content);
    return result;
  } catch (error) {
    Logger.log("API Fetch Error: " + error.toString());
    return { 
      success: false, 
      message: "❌ Error connecting to web API: " + error.message 
    };
  }
}

// ==================== COMMAND HANDLERS ====================
function handleBranchStatsCommand(chatId, branchCode) {
  try {
    if (!branchCode) {
      const message = "❌ Please enter a branch code\n\n" +
                     "Example:\n" +
                     "`/a BAN`\n" +
                     "`/a SVA`\n" +
                     "`/a KAM`";
      sendTelegramMessage(chatId, message, { parse_mode: "Markdown" });
      return;
    }
    
    const result = fetchFromWebAPI("/api/telegram?branch=" + branchCode);
    
    if (result.success) {
      // Send the formatted message from API
      sendTelegramMessage(chatId, "<pre>" + result.message + "</pre>", 
        { parse_mode: "HTML" });
      
      // Send closing message
      Utilities.sleep(500);
      sendClosingMessage(chatId);
    } else {
      sendTelegramMessage(chatId, result.message);
    }
  } catch (error) {
    sendTelegramMessage(chatId, "❌ Error: " + error.message);
  }
}

function handleAllBranchesCommand(chatId) {
  try {
    const result = fetchFromWebAPI("/api/telegram?action=all");
    
    if (result.success) {
      // Send the formatted message from API
      sendTelegramMessage(chatId, "<pre>" + result.message + "</pre>", 
        { parse_mode: "HTML" });
      
      // Send closing message
      Utilities.sleep(500);
      sendClosingMessage(chatId);
    } else {
      sendTelegramMessage(chatId, result.message);
    }
  } catch (error) {
    sendTelegramMessage(chatId, "❌ Error: " + error.message);
  }
}

function handleCompareCommand(chatId, args) {
  const branches = args.toUpperCase().split(/[\s,]+/).filter(b => b);
  
  if (branches.length < 2) {
    sendTelegramMessage(chatId, "📝 Usage: `/compare BAN SVA`\nExample: `/compare BAN SVA KAM`", 
      { parse_mode: "Markdown" });
    return;
  }
  
  try {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { 
      timeZone: GLOBAL_CONFIG.TELEGRAM_BOT.TIMEZONE,
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    
    const timeStr = now.toLocaleTimeString('en-US', { 
      timeZone: GLOBAL_CONFIG.TELEGRAM_BOT.TIMEZONE,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    
    let message = "<pre>\n";
    message += "📊 KPI MONTHLY REPORT - COMPARISON\n";
    message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
    message += "🕘 Time : " + timeStr + " (GMT+7)\n";
    message += "📅 Date : " + dateStr + "\n";
    message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
    
    const branchData = [];
    
    // Fetch data for each branch
    for (let i = 0; i < branches.length; i++) {
      const result = fetchFromWebAPI("/api/telegram?branch=" + branches[i]);
      if (result.success && result.data) {
        const data = result.data;
        const totalOk = data.filter(r => r.status === "OK").length;
        const total = data.length;
        const percentage = total > 0 ? Math.round((totalOk / total) * 100) : 0;
        
        branchData.push({
          branch: branches[i],
          total: total,
          ok: totalOk,
          percentage: percentage
        });
      }
    }
    
    if (branchData.length === 0) {
      sendTelegramMessage(chatId, "❌ No data found for the specified branches.");
      return;
    }
    
    // Sort by total OK (descending)
    branchData.sort((a, b) => b.ok - a.ok);
    
    message += "Rank | Branch | Total | OK |   %   | Status\n";
    message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
    
    branchData.forEach((branch, index) => {
      let statusEmoji = "✅";
      if (branch.percentage < 50) statusEmoji = "❌";
      else if (branch.percentage < 80) statusEmoji = "⚠️";
      
      const rank = String(index + 1).padStart(2);
      const branchName = branch.branch.padEnd(6);
      const totalStr = String(branch.total).padStart(3);
      const okStr = String(branch.ok).padStart(2);
      const percentStr = branch.percentage.toString().padStart(3) + "%";
      
      message += rank + ". | " + branchName + " | " + totalStr + "   | " + 
                 okStr + " | " + percentStr + "  | " + statusEmoji + "\n";
    });
    
    message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
    
    const totalOk = branchData.reduce((sum, b) => sum + b.ok, 0);
    const totalDays = branchData.reduce((sum, b) => sum + b.total, 0);
    const avgPercentage = totalDays > 0 ? Math.round((totalOk / totalDays) * 100) : 0;
    
    message += "📈 COMPARISON SUMMARY\n";
    message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
    message += "Compared Branches : " + branchData.length + "\n";
    message += "📦 Total Days     : " + totalDays + "\n";
    message += "✅ Total OK       : " + totalOk + "\n";
    message += "📈 Average Progress : " + avgPercentage + "%\n";
    message += "🏆 Top Performer  : " + branchData[0].branch + " (" + branchData[0].ok + ")\n";
    message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
    message += "</pre>";
    
    sendTelegramMessage(chatId, message, { parse_mode: "HTML" });
    
    Utilities.sleep(500);
    sendClosingMessage(chatId);
  } catch (error) {
    sendTelegramMessage(chatId, "❌ Error: " + error.message);
  }
}

// ==================== MESSAGE FUNCTIONS ====================
function sendWelcomeMessage(chatId) {
  const message = "👋 *Welcome to KPI Monthly Report Bot!*\n\n" +
                  "I provide KPI reports for all branches.\n\n" +
                  "📊 *Commands:*\n" +
                  "`/a BAN` - View BAN branch report\n" +
                  "`/a SVA` - View SVA branch report\n" +
                  "`/a all` - View all branches summary\n" +
                  "`/compare BAN SVA` - Compare branches\n" +
                  "`/help` - View help\n\n" +
                  "Example: `/a BAN`";
  sendTelegramMessage(chatId, message, { parse_mode: "Markdown" });
}

function sendTelegramHelpMessage(chatId) {
  const message = "🤖 *Available Commands:*\n\n" +
                  "*Branch Reports:*\n" +
                  "`/a [code]` - View branch KPI report\n" +
                  "`/a all` - Summary of all branches\n" +
                  "`/compare CODE1 CODE2` - Compare branches\n\n" +
                  "*Examples:*\n" +
                  "`/a BAN` - View BAN branch\n" +
                  "`/a SVA` - View SVA branch\n" +
                  "`/a all` - View all branches\n" +
                  "`/compare BAN SVA` - Compare BAN and SVA\n\n" +
                  "*Supported Branch Codes:*\n" +
                  "BAN, BAT, CHA, CHH, KAM, KAN, KANZ1, KOH, KRA,\n" +
                  "MON, ODD, PRE, PNP, PNPZ1, PNPZ2, PRH, PUR,\n" +
                  "ROT, SIE, SIH, SPE, STU, SVA, TAK, THO";
  sendTelegramMessage(chatId, message, { parse_mode: "Markdown" });
}

function sendUnknownCommandMessage(chatId, command) {
  const message = "❓ Unknown command: `" + command + "`\n\n" +
                 "Available commands:\n" +
                 "`/a BAN` - View branch report\n" +
                 "`/a all` - All branches summary\n" +
                 "`/compare` - Compare branches\n" +
                 "`/help` - Help";
  
  sendTelegramMessage(chatId, message, { parse_mode: "Markdown" });
}

function sendClosingMessage(chatId) {
  const closingMessage = "<pre>\nសូមផ្ងើមក អោយជារៀងរាល់ថ្ងៃ អរគុណ ។\n</pre>";
  sendTelegramMessage(chatId, closingMessage, { parse_mode: "HTML" });
}

// ==================== TELEGRAM API FUNCTIONS ====================
function sendTelegramMessage(chatId, text, options = {}) {
  try {
    const url = "https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage";
    
    const payload = {
      chat_id: chatId,
      text: text,
      parse_mode: options.parse_mode || "Markdown",
      disable_web_page_preview: true
    };
    
    if (options.reply_markup) {
      payload.reply_markup = options.reply_markup;
    }
    
    const params = {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    };
    
    const response = UrlFetchApp.fetch(url, params);
    const result = JSON.parse(response.getContentText());
    
    if (!result.ok) {
      Logger.log("Error sending message: " + JSON.stringify(result));
    }
    
    return result;
  } catch (error) {
    Logger.log("Error in sendMessage: " + error.toString());
    return { ok: false, error: error.toString() };
  }
}

function handleCallbackQuery(callbackQuery) {
  const chatId = callbackQuery.message.chat.id;
  sendTelegramMessage(chatId, "This bot only supports viewing KPI reports.");
  
  const answerUrl = "https://api.telegram.org/bot" + BOT_TOKEN + "/answerCallbackQuery";
  const answerPayload = {
    callback_query_id: callbackQuery.id
  };
  
  UrlFetchApp.fetch(answerUrl, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(answerPayload)
  });
}

// ==================== WEBHOOK FUNCTIONS ====================
function setWebhook() {
  const webAppUrl = ScriptApp.getService().getUrl();
  const url = "https://api.telegram.org/bot" + BOT_TOKEN + "/setWebhook";
  
  const payload = {
    url: webAppUrl,
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: true
  };
  
  const params = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  
  const response = UrlFetchApp.fetch(url, params);
  const result = JSON.parse(response.getContentText());
  
  if (result.ok) {
    Logger.log("✅ Webhook set successfully!");
    return "✅ Webhook set successfully!\n\nURL: " + webAppUrl;
  } else {
    Logger.log("❌ Failed to set webhook: " + result.description);
    throw new Error("❌ Failed to set webhook: " + result.description);
  }
}

function getWebhookInfo() {
  const url = "https://api.telegram.org/bot" + BOT_TOKEN + "/getWebhookInfo";
  const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  const result = JSON.parse(response.getContentText());
  
  Logger.log("Webhook Info: " + JSON.stringify(result, null, 2));
  return result;
}

function deleteWebhook() {
  const url = "https://api.telegram.org/bot" + BOT_TOKEN + "/deleteWebhook?drop_pending_updates=true";
  const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  const result = JSON.parse(response.getContentText());
  
  Logger.log("Delete Webhook: " + JSON.stringify(result, null, 2));
  return result;
}
