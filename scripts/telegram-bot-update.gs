// ==================================================
// UPDATED TELEGRAM BOT INTEGRATION
// This replaces the data functions in your original bot
// ==================================================

// Your deployed web app URL
const WEB_APP_URL = "https://your-app.vercel.app"; // Update this after deploying

// ==================== DATA FUNCTIONS (UPDATED) ====================

function getBranchDataFromSheet(branchCode) {
  try {
    // Call web API instead of reading directly from sheet
    const url = `${WEB_APP_URL}/api/save-kpi?branch=${branchCode}`;
    const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    const result = JSON.parse(response.getContentText());
    
    if (result.success && result.data) {
      return result.data;
    }
    
    return null;
  } catch (error) {
    Logger.log("Error fetching branch data: " + error.toString());
    return null;
  }
}

function getAllBranchesData() {
  try {
    // Call web API instead of reading directly from sheet
    const url = `${WEB_APP_URL}/api/save-kpi?action=all`;
    const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    const result = JSON.parse(response.getContentText());
    
    if (result.success && result.branches) {
      return result.branches;
    }
    
    return [];
  } catch (error) {
    Logger.log("Error fetching all branches: " + error.toString());
    return [];
  }
}

// ==================== WEBHOOK FOR DATA SYNC ====================

function setupWebhook() {
  const webAppUrl = ScriptApp.getService().getUrl();
  const properties = PropertiesService.getScriptProperties();
  properties.setProperty("WEBHOOK_URL", webAppUrl);
  
  Logger.log("Webhook URL: " + webAppUrl);
  return webAppUrl;
}

// Receive updates from web app (optional)
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // Handle webhook from web app
    if (data.type === "kpi_update") {
      Logger.log("KPI Update received: " + JSON.stringify(data));
      // You can trigger notifications here if needed
      return ContentService.createTextOutput(
        JSON.stringify({ success: true })
      ).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Original Telegram bot handling
    if (data.message) {
      handleMessage(data.message);
    } else if (data.callback_query) {
      handleCallbackQuery(data.callback_query);
    }
    
    return ContentService.createTextOutput("OK");
  } catch (error) {
    Logger.log("Error in doPost: " + error.toString());
    return ContentService.createTextOutput("Error: " + error.message);
  }
}

// ==================== TESTING FUNCTIONS ====================

function testBranchAPI() {
  const data = getBranchDataFromSheet("BAN");
  Logger.log("Branch data: " + JSON.stringify(data));
}

function testAllBranchesAPI() {
  const data = getAllBranchesData();
  Logger.log("All branches count: " + data.length);
  Logger.log("First branch: " + JSON.stringify(data[0]));
}
