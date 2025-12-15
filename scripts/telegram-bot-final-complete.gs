// ==================== TELEGRAM BOT KPI TRACKER ====================
// Bot Token: 8546680921:AAFD2HvkJ-I6JRkJbZgT59SVLEFiaPLVfWQ
// Replace WEB_APP_URL with your Vercel deployment URL

const BOT_TOKEN = "8546680921:AAFD2HvkJ-I6JRkJbZgT59SVLEFiaPLVfWQ";
const WEB_APP_URL = "https://YOUR_VERCEL_URL.vercel.app"; // Replace with your Vercel URL
const WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbx1Y4AokwMLJo9WXAybJB3hZbsNQ0z7pxazreUJp-NgbpAVjn7fWrno59b4Hsbf0AYJqQ/exec";
const TELEGRAM_API_URL = "https://api.telegram.org/bot" + BOT_TOKEN;

// ==================== MAIN WEBHOOK HANDLER ====================
function doPost(e) {
  try {
    const update = JSON.parse(e.postData.contents);
    
    if (update.message) {
      handleMessage(update.message);
    } else if (update.callback_query) {
      handleCallbackQuery(update.callback_query);
    }
    
    return ContentService.createTextOutput("OK");
  } catch (error) {
    Logger.log("Error in doPost: " + error.toString());
    return ContentService.createTextOutput("Error: " + error.toString());
  }
}

function doGet(e) {
  return ContentService.createTextOutput("🤖 Telegram Bot is running!");
}

// ==================== MESSAGE HANDLING ====================
function handleMessage(message) {
  const chatId = message.chat.id;
  const text = message.text || "";
  
  if (text.startsWith("/")) {
    handleCommand(chatId, text);
  } else {
    sendMessage(chatId, "❓ I don't understand. Try:\n`/a BAN` - View BAN branch\n`/a all` - View all branches", {parse_mode: "Markdown"});
  }
}

function handleCommand(chatId, text) {
  const parts = text.split(" ");
  const command = parts[0].toLowerCase();
  const args = parts.slice(1).join(" ");
  
  switch (command) {
    case "/start":
      sendWelcomeMessage(chatId);
      break;
    
    case "/help":
      sendHelpMessage(chatId);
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
      sendMessage(chatId, "❓ Unknown command: `" + command + "`\n\nTry `/help` for available commands", {parse_mode: "Markdown"});
  }
}

function handleACommand(chatId, args) {
  const arg = args.trim().toUpperCase();
  
  if (!arg) {
    sendMessage(chatId, "📝 Usage:\n`/a BAN` - View BAN branch\n`/a all` - View all branches", {parse_mode: "Markdown"});
    return;
  }
  
  if (arg === "ALL") {
    handleAllBranchesCommand(chatId);
  } else {
    handleBranchStatsCommand(chatId, arg);
  }
}

// ==================== DATA FETCHING ====================
function getBranchData(branchCode) {
  try {
    const url = WEB_APP_URL + "/api/telegram?branch=" + encodeURIComponent(branchCode.toUpperCase());
    Logger.log("[v0] Fetching branch data from: " + url);
    
    const response = UrlFetchApp.fetch(url, {muteHttpExceptions: true});
    const statusCode = response.getResponseCode();
    const content = response.getContentText();
    
    Logger.log("[v0] Response status: " + statusCode);
    Logger.log("[v0] Response content: " + content);
    
    if (statusCode !== 200) {
      Logger.log("[v0] Error: Got status code " + statusCode);
      return null;
    }
    
    const result = JSON.parse(content);
    
    if (result.success && result.data) {
      Logger.log("[v0] Successfully fetched data for " + branchCode);
      return result.data;
    }
    
    Logger.log("[v0] Response was not successful: " + JSON.stringify(result));
    return null;
  } catch (error) {
    Logger.log("[v0] Error fetching branch data: " + error.toString());
    return null;
  }
}

function getAllBranchesData() {
  try {
    const url = WEB_APP_URL + "/api/telegram?type=all";
    Logger.log("[v0] Fetching all branches from: " + url);
    
    const response = UrlFetchApp.fetch(url, {muteHttpExceptions: true});
    const statusCode = response.getResponseCode();
    const content = response.getContentText();
    
    Logger.log("[v0] Response status: " + statusCode);
    Logger.log("[v0] Response content length: " + content.length);
    
    if (statusCode !== 200) {
      Logger.log("[v0] Error: Got status code " + statusCode);
      return [];
    }
    
    const result = JSON.parse(content);
    
    if (result.success && result.data) {
      Logger.log("[v0] Successfully fetched " + result.data.length + " branches");
      return result.data;
    }
    
    Logger.log("[v0] Response was not successful: " + JSON.stringify(result));
    return [];
  } catch (error) {
    Logger.log("[v0] Error fetching all branches: " + error.toString());
    return [];
  }
}

// ==================== COMMAND HANDLERS ====================
function handleBranchStatsCommand(chatId, branchCode) {
  const data = getBranchData(branchCode);
  
  if (!data) {
    sendMessage(chatId, "❌ No data found for branch \"" + branchCode + "\"");
    return;
  }
  
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  
  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  
  let message = "<pre>\n";
  message += "📊 KPI MONTHLY REPORT\n";
  message += "BRANCH : " + data.branch + "\n";
  message += "━━━━━━━━━━━━━━━━━━━━\n";
  message += "🕘 Time : " + timeStr + " (GMT+7)\n";
  message += "📅 Date : " + dateStr + "\n";
  message += "━━━━━━━━━━━━━━━━━━━━\n";
  message += "🎯 Target         : " + (data.target || 0) + "  ✅\n";
  message += "📦 Completed  : " + (data.completed || 0) + "  ✅\n";
  message += "📈 Progress   : " + (data.percentage || 0) + "%  ✅\n";
  message += "━━━━━━━━━━━━━━━━━━━━\n";
  message += "📝 Status\n";
  message += "━━━━━━━━━━━━━━━━━━━━\n";
  
  if (data.weeklyData) {
    for (let i = 0; i < data.weeklyData.length; i++) {
      const week = data.weeklyData[i];
      const status = week.count > 0 ? "✅" : "❌";
      message += "W" + (i + 1) + " : " + week.count + " " + status + "\n";
    }
  }
  
  message += "━━━━━━━━━━━━━━━━━━━━\n";
  message += "</pre>";
  
  sendMessage(chatId, message, {parse_mode: "HTML"});
}

function handleAllBranchesCommand(chatId) {
  const allData = getAllBranchesData();
  
  if (!allData || allData.length === 0) {
    sendMessage(chatId, "📭 No branch data available.");
    return;
  }
  
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  
  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  
  let message = "<pre>\n";
  message += "📊 KPI MONTHLY REPORT - ALL BRANCHES\n";
  message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
  message += "🕘 Time : " + timeStr + " (GMT+7)\n";
  message += "📅 Date : " + dateStr + "\n";
  message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
  
  message += "No. | Branch  | Target | Completed |  %  | Status\n";
  message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
  
  let totalTarget = 0;
  let totalCompleted = 0;
  
  allData.forEach((branch, index) => {
    const no = String(index + 1).padStart(2);
    const branchName = (branch.branch || "").padEnd(8);
    const target = Number(branch.target) || 0;
    const completed = Number(branch.completed) || 0;
    const percentage = target > 0 ? (completed / target * 100).toFixed(0) : 0;
    
    const status = percentage >= 80 ? "✅" : percentage >= 50 ? "⚠️" : "❌";
    
    message += no + ". | " + branchName + " | " + String(target).padStart(3) + "    | " + String(completed).padStart(4) + "     | " + String(percentage).padStart(3) + "%  | " + status + "\n";
    
    totalTarget += target;
    totalCompleted += completed;
  });
  
  const totalPercentage = totalTarget > 0 ? (totalCompleted / totalTarget * 100).toFixed(0) : 0;
  
  message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
  message += "📈 OVERALL SUMMARY\n";
  message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
  message += "Total Branches  : " + allData.length + "\n";
  message += "🎯 Total Target  : " + totalTarget + "\n";
  message += "📦 Total Completed : " + totalCompleted + "\n";
  message += "📈 Overall Progress : " + totalPercentage + "%\n";
  message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
  message += "</pre>";
  
  sendMessage(chatId, message, {parse_mode: "HTML"});
}

function handleCompareCommand(chatId, args) {
  const branches = args.toUpperCase().split(/[\s,]+/).filter(b => b);
  
  if (branches.length < 2) {
    sendMessage(chatId, "📝 Usage: `/compare BAN SVA`", {parse_mode: "Markdown"});
    return;
  }
  
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  
  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  
  let message = "<pre>\n";
  message += "📊 KPI COMPARISON\n";
  message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
  message += "🕘 Time : " + timeStr + " (GMT+7)\n";
  message += "📅 Date : " + dateStr + "\n";
  message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
  
  const branchData = [];
  
  branches.forEach(code => {
    const data = getBranchData(code);
    if (data) {
      branchData.push(data);
    }
  });
  
  if (branchData.length === 0) {
    sendMessage(chatId, "❌ No data found for the specified branches.");
    return;
  }
  
  branchData.sort((a, b) => (Number(b.completed) || 0) - (Number(a.completed) || 0));
  
  message += "Rank | Branch  | Target | Completed |  %  | Status\n";
  message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
  
  let totalTarget = 0;
  let totalCompleted = 0;
  
  branchData.forEach((branch, index) => {
    const rank = String(index + 1).padStart(2);
    const branchName = (branch.branch || "").padEnd(8);
    const target = Number(branch.target) || 0;
    const completed = Number(branch.completed) || 0;
    const percentage = target > 0 ? (completed / target * 100).toFixed(0) : 0;
    
    const status = percentage >= 80 ? "✅" : percentage >= 50 ? "⚠️" : "❌";
    
    message += rank + ". | " + branchName + " | " + String(target).padStart(3) + "    | " + String(completed).padStart(4) + "     | " + String(percentage).padStart(3) + "%  | " + status + "\n";
    
    totalTarget += target;
    totalCompleted += completed;
  });
  
  const totalPercentage = totalTarget > 0 ? (totalCompleted / totalTarget * 100).toFixed(0) : 0;
  
  message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
  message += "🏆 Top Performer: " + branchData[0].branch + " (" + branchData[0].completed + ")\n";
  message += "📈 Average Progress: " + totalPercentage + "%\n";
  message += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
  message += "</pre>";
  
  sendMessage(chatId, message, {parse_mode: "HTML"});
}

// ==================== MESSAGE FUNCTIONS ====================
function sendWelcomeMessage(chatId) {
  const message = "👋 *Welcome to KPI Monthly Report Bot!*\n\n" +
                  "I provide KPI reports for all branches.\n\n" +
                  "📊 *Commands:*\n" +
                  "`/a BAN` - View BAN branch report\n" +
                  "`/a all` - View all branches summary\n" +
                  "`/compare BAN SVA` - Compare branches\n" +
                  "`/help` - View help\n\n" +
                  "Example: `/a BAN`";
  sendMessage(chatId, message, {parse_mode: "Markdown"});
}

function sendHelpMessage(chatId) {
  const message = "🤖 *Available Commands:*\n\n" +
                  "*Branch Reports:*\n" +
                  "`/a [code]` - View branch KPI report\n" +
                  "`/a all` - Summary of all branches\n" +
                  "`/compare CODE1 CODE2` - Compare branches\n\n" +
                  "*Examples:*\n" +
                  "`/a BAN` - View BAN branch\n" +
                  "`/a all` - View all branches\n" +
                  "`/compare BAN SVA` - Compare BAN and SVA\n\n" +
                  "*Supported Branches:*\n" +
                  "BAN, BAT, CHA, CHH, KAM, KAN, KANZ1, KOH, KRA, MON, ODD, PRE, PNP, PNPZ1, PNPZ2, PRH, PUR, ROT, SIE, SIH, SPE, STU, SVA, TAK, THO";
  sendMessage(chatId, message, {parse_mode: "Markdown"});
}

function handleCallbackQuery(callbackQuery) {
  const chatId = callbackQuery.message.chat.id;
  sendMessage(chatId, "This bot only supports viewing KPI reports.");
  
  const answerUrl = TELEGRAM_API_URL + "/answerCallbackQuery";
  const answerPayload = {
    callback_query_id: callbackQuery.id
  };
  
  UrlFetchApp.fetch(answerUrl, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(answerPayload)
  });
}

// ==================== TELEGRAM API FUNCTIONS ====================
function sendMessage(chatId, text, options = {}) {
  try {
    const url = TELEGRAM_API_URL + "/sendMessage";
    
    const payload = {
      chat_id: chatId,
      text: text,
      parse_mode: options.parse_mode || "Markdown",
      disable_web_page_preview: true
    };
    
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

// ==================== WEBHOOK SETUP ====================
function setWebhook() {
  const url = TELEGRAM_API_URL + "/setWebhook";
  const payload = {
    url: WEBHOOK_URL,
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
    Logger.log("✅ Webhook set successfully at: " + WEBHOOK_URL);
  } else {
    Logger.log("❌ Failed to set webhook: " + result.description);
  }
}

function deleteWebhook() {
  const url = TELEGRAM_API_URL + "/deleteWebhook?drop_pending_updates=true";
  const response = UrlFetchApp.fetch(url, {muteHttpExceptions: true});
  const result = JSON.parse(response.getContentText());
  
  if (result.ok) {
    Logger.log("✅ Webhook deleted successfully!");
  } else {
    Logger.log("❌ Failed to delete webhook: " + result.description);
  }
}
