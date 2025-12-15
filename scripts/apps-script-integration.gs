// ==================================================
// GOOGLE APPS SCRIPT INTEGRATION FOR WEB APP
// Add these functions to your existing Apps Script
// ==================================================

// ==================== WEB APP HANDLERS ====================

/**
 * Handle GET requests from web app
 * Used for fetching branch data
 */
function doGet(e) {
  try {
    const params = e.parameter || {};
    console.log("[Apps Script] Received GET request with params:", JSON.stringify(params));
    
    // Handle branch data request
    if (params.action === "getBranch" && params.branch) {
      console.log("[Apps Script] Fetching branch data for:", params.branch);
      const branchData = getBranchDataFromSheet(params.branch);
      
      if (!branchData) {
        return createJsonResponse({
          success: false,
          message: `Branch "${params.branch}" not found`
        });
      }
      
      return createJsonResponse({
        success: true,
        data: branchData
      });
    }
    
    // Handle all branches request
    if (params.action === "getAllBranches") {
      console.log("[Apps Script] Fetching all branches");
      const allData = getAllBranchesData();
      return createJsonResponse({
        success: true,
        branches: allData
      });
    }
    
    // Default: Return status page
    console.log("[Apps Script] Returning status page");
    const sheet = SpreadsheetApp.getActiveSpreadsheet();
    const lastUpdate = new Date().toLocaleString('en-US', { 
      timeZone: GLOBAL_CONFIG.TELEGRAM_BOT.TIMEZONE 
    });
    
    return ContentService.createTextOutput(
      `🤖 KPI System Status: Active\n\n` +
      `📊 Data Sheet: ${GLOBAL_CONFIG.TELEGRAM_BOT.SHEET_NAME}\n` +
      `🕐 Last Update: ${lastUpdate}\n` +
      `🌍 Timezone: ${GLOBAL_CONFIG.TELEGRAM_BOT.TIMEZONE}\n\n` +
      `✅ System is running correctly!\n\n` +
      `Endpoints:\n` +
      `- GET ?action=getBranch&branch=BAN\n` +
      `- GET ?action=getAllBranches\n` +
      `- POST action=saveKpiData with data\n`
    ).setMimeType(ContentService.MimeType.TEXT);
    
  } catch (error) {
    console.error("[Apps Script] Error in doGet:", error.toString());
    return createJsonResponse({
      success: false,
      message: error.message
    });
  }
}

/**
 * Handle POST requests from web app
 * Used for saving KPI data
 */
function doPost(e) {
  try {
    // Parse incoming data
    const contentType = e.postData.type;
    const contents = e.postData.contents;
    
    console.log("[Apps Script] Received POST request");
    console.log("[Apps Script] Content-Type:", contentType);
    
    // Parse JSON
    let data;
    try {
      data = JSON.parse(contents);
    } catch (parseError) {
      console.error("[Apps Script] JSON parse error:", parseError);
      return createJsonResponse({
        success: false,
        message: "Invalid JSON: " + parseError.message
      });
    }
    
    console.log("[Apps Script] Parsed data:", JSON.stringify(data));
    
    // Check if this is a web app request (has 'action' field)
    if (data.action === "saveKpiData") {
      console.log("[Apps Script] Processing web app saveKpiData request");
      
      if (!data.data) {
        return createJsonResponse({
          success: false,
          message: "Missing 'data' field in request"
        });
      }
      
      const result = saveKpiDataSimple(data.data);
      console.log("[Apps Script] Save result:", JSON.stringify(result));
      return createJsonResponse(result);
    }
    
    // Check if this is a Telegram bot update (has 'message' or 'callback_query')
    if (data.message) {
      console.log("[Apps Script] Processing Telegram message");
      validateBotConfig();
      handleMessage(data.message);
      return ContentService.createTextOutput("OK").setMimeType(ContentService.MimeType.TEXT);
    }
    
    if (data.callback_query) {
      console.log("[Apps Script] Processing Telegram callback query");
      validateBotConfig();
      handleCallbackQuery(data.callback_query);
      return ContentService.createTextOutput("OK").setMimeType(ContentService.MimeType.TEXT);
    }
    
    // Unknown request type
    console.warn("[Apps Script] Unknown request type:", JSON.stringify(data));
    return createJsonResponse({
      success: false,
      message: "Unknown action or missing required fields"
    });
    
  } catch (error) {
    console.error("[Apps Script] Error in doPost:", error.toString());
    console.error("[Apps Script] Stack trace:", error.stack);
    
    return createJsonResponse({
      success: false,
      message: error.message,
      error: error.toString()
    });
  }
}

// ==================== CORS SUPPORT (Optional) ====================

/**
 * If you need CORS support for local development
 */
function doOptions(e) {
  return ContentService
    .createTextOutput("")
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeader("Access-Control-Allow-Origin", "*")
    .setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    .setHeader("Access-Control-Allow-Headers", "Content-Type");
}

// ==================== TEST FUNCTIONS ====================

/**
 * Test the web app endpoints
 */
function testWebAppEndpoints() {
  // Test getting branch data
  const branchData = getBranchDataFromSheet("BAN");
  Logger.log("Branch Data: " + JSON.stringify(branchData));
  
  // Test getting all branches
  const allData = getAllBranchesData();
  Logger.log("All Branches Count: " + allData.length);
  
  // Test saving data
  const testData = {
    branch: "បន្ទាយមានជ័យ (BAN)",
    week: 1,
    status: "OK",
    dates: ["2024-12-16", "2024-12-17"]
  };
  
  const saveResult = saveKpiDataSimple(testData);
  Logger.log("Save Result: " + JSON.stringify(saveResult));
}

/**
 * Get the deployed web app URL
 */
function getWebAppUrl() {
  const url = ScriptApp.getService().getUrl();
  Logger.log("Web App URL: " + url);
  Logger.log("\nAdd this to your .env.local:");
  Logger.log("GOOGLE_APPS_SCRIPT_URL=" + url);
  return url;
}

// ==================== HELPER FUNCTIONS ====================

/**
 * Helper function to create JSON response with proper headers
 * Added CORS headers for web app access
 */
function createJsonResponse(data) {
  const output = ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
    
  // Add CORS headers if needed
  // Uncomment these lines if you need CORS support for local development
  // output.setHeader("Access-Control-Allow-Origin", "*");
  // output.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  // output.setHeader("Access-Control-Allow-Headers", "Content-Type");
  
  return output;
}

// ==================== DATA FETCHING AND SAVING ====================

/**
 * Fetch branch data from the spreadsheet
 * @param {string} branch - The branch name to fetch data for
 * @returns {Object|null} - The branch data or null if not found
 */
function getBranchDataFromSheet(branch) {
  // Implementation here
}

/**
 * Fetch data for all branches from the spreadsheet
 * @returns {Array} - An array of branch data
 */
function getAllBranchesData() {
  // Implementation here
}

/**
 * Save KPI data to the spreadsheet
 * @param {Object} data - The KPI data to save
 * @returns {Object} - The result of the save operation
 */
function saveKpiDataSimple(data) {
  // Implementation here
}

/**
 * Handle incoming Telegram messages
 * @param {Object} message - The Telegram message object
 */
function handleMessage(message) {
  // Implementation here
}

/**
 * Handle incoming Telegram callback queries
 * @param {Object} callbackQuery - The Telegram callback query object
 */
function handleCallbackQuery(callbackQuery) {
  // Implementation here
}

/**
 * Validate Telegram bot configuration
 */
function validateBotConfig() {
  // Implementation here
}

const GLOBAL_CONFIG = {
  TELEGRAM_BOT: {
    SHEET_NAME: "Sheet1",
    TIMEZONE: "UTC"
  }
};
