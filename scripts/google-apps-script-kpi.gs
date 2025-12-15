// ==================== KPI DATA MANAGEMENT ====================
// This script handles KPI data storage in Google Sheets for the web app

const SHEET_CONFIG = {
  SHEET_NAME: "KPI_Tracker",
  SHEET_ID: "1DFhGZt2ak0sdLTFDZxly3Vueay0SjX1Ts3fSZ-I26rs"
};

// Main doPost handler - handles both Telegram and Web App requests
function doPost(e) {
  try {
    const postData = JSON.parse(e.postData.contents);
    
    // Check if this is a Telegram bot request
    if (postData.message || postData.callback_query) {
      // Handle Telegram bot (your existing code)
      return handleTelegramRequest(postData);
    }
    
    // Handle Web App KPI data save request
    if (postData.action === "saveKpiData") {
      return handleSaveKpiData(postData.data);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Unknown action"
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log("Error in doPost: " + error.toString());
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Error: " + error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Main doGet handler - handles data retrieval requests
function doGet(e) {
  try {
    const branch = e.parameter.branch;
    const action = e.parameter.action;
    
    if (action === "all") {
      return handleGetAllBranches();
    }
    
    if (branch) {
      return handleGetBranchData(branch);
    }
    
    // Default status response
    return ContentService.createTextOutput(
      "KPI Tracker API - Ready\n" +
      "Use: ?branch=CODE or ?action=all"
    ).setMimeType(ContentService.MimeType.TEXT);
    
  } catch (error) {
    Logger.log("Error in doGet: " + error.toString());
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ==================== SAVE KPI DATA ====================
function handleSaveKpiData(data) {
  try {
    Logger.log("Saving KPI data: " + JSON.stringify(data));
    
    const ss = SpreadsheetApp.openById(SHEET_CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_CONFIG.SHEET_NAME);
    
    if (!sheet) {
      throw new Error("Sheet '" + SHEET_CONFIG.SHEET_NAME + "' not found");
    }
    
    const branch = data.branch;
    const weekNumber = data.week;
    const status = data.status;
    const dates = data.dates;
    
    // Find branch row
    const lastRow = sheet.getLastRow();
    let branchRow = -1;
    
    for (let row = 5; row <= lastRow; row++) {
      const cellValue = sheet.getRange(row, 1).getValue();
      if (cellValue === branch) {
        branchRow = row;
        break;
      }
    }
    
    if (branchRow === -1) {
      throw new Error("Branch '" + branch + "' not found in sheet");
    }
    
    // Get day numbers from row 3
    const lastCol = sheet.getLastColumn();
    const row3 = sheet.getRange(3, 1, 1, lastCol).getValues()[0];
    
    // Create map of day number to column
    const dayToColumn = {};
    for (let col = 0; col < row3.length; col++) {
      const dayNum = row3[col];
      if (typeof dayNum === 'number' && dayNum >= 1 && dayNum <= 31) {
        dayToColumn[dayNum] = col + 1;
      }
    }
    
    let updatedCount = 0;
    const failedDates = [];
    
    // Update each date
    for (let i = 0; i < dates.length; i++) {
      const dateStr = dates[i];
      const date = new Date(dateStr);
      const day = date.getDate();
      
      if (dayToColumn[day]) {
        const col = dayToColumn[day];
        sheet.getRange(branchRow, col).setValue(status);
        updatedCount++;
      } else {
        failedDates.push(day);
      }
    }
    
    // Update last modified column (last column)
    sheet.getRange(branchRow, lastCol).setValue(new Date());
    
    SpreadsheetApp.flush();
    
    Logger.log("Save complete. Updated: " + updatedCount + ", Failed: " + failedDates.length);
    
    let message = "✅ បានធ្វើបច្ចុប្បន្នភាព " + updatedCount + " ថ្ងៃ";
    if (failedDates.length > 0) {
      message += "\n⚠️ មិនអាចរក្សាទុក " + failedDates.length + " ថ្ងៃ: " + failedDates.join(", ");
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: message,
      updated: updatedCount,
      failed: failedDates.length,
      failedDates: failedDates
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log("Error in handleSaveKpiData: " + error.toString());
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "កំហុស: " + error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ==================== GET BRANCH DATA ====================
function handleGetBranchData(branch) {
  try {
    const ss = SpreadsheetApp.openById(SHEET_CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_CONFIG.SHEET_NAME);
    
    if (!sheet) {
      throw new Error("Sheet not found");
    }
    
    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();
    
    // Find branch row
    let branchRow = -1;
    for (let row = 5; row <= lastRow; row++) {
      if (sheet.getRange(row, 1).getValue() === branch) {
        branchRow = row;
        break;
      }
    }
    
    if (branchRow === -1) {
      throw new Error("Branch not found");
    }
    
    // Read data from the row
    const rowData = sheet.getRange(branchRow, 1, 1, lastCol).getValues()[0];
    
    // Calculate totals (count OK values)
    let total = 0;
    const weeks = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    
    // Count OK values in each week column
    for (let col = 2; col < lastCol; col++) {
      const value = rowData[col];
      if (value === "OK") {
        total++;
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      branch: branch,
      total: total,
      week1: weeks[1],
      week2: weeks[2],
      week3: weeks[3],
      week4: weeks[4],
      week5: weeks[5]
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ==================== GET ALL BRANCHES ====================
function handleGetAllBranches() {
  try {
    const ss = SpreadsheetApp.openById(SHEET_CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_CONFIG.SHEET_NAME);
    
    if (!sheet) {
      throw new Error("Sheet not found");
    }
    
    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();
    const data = sheet.getRange(5, 1, lastRow - 4, lastCol).getValues();
    
    const branches = data.map(row => {
      const branch = row[0];
      let total = 0;
      
      // Count OK values
      for (let i = 1; i < row.length; i++) {
        if (row[i] === "OK") {
          total++;
        }
      }
      
      return {
        branch: branch,
        total: total
      };
    });
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      branches: branches
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ==================== TELEGRAM BOT HANDLER ====================
// Your existing Telegram bot code would go here
function handleTelegramRequest(update) {
  // Your existing Telegram bot logic
  // This keeps your bot working while adding web app functionality
  return ContentService.createTextOutput(JSON.stringify({
    ok: true
  })).setMimeType(ContentService.MimeType.JSON);
}
