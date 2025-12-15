# Update Telegram Bot to Use Supabase API

Your data is now stored in Supabase. Update your Telegram bot to fetch from the Next.js API.

## Option 1: Update Google Apps Script (Recommended)

Replace your existing `getBranchDataFromSheet()` and `getAllBranchesData()` functions:

\`\`\`javascript
// Add this at the top of your script
const API_BASE_URL = 'https://your-app.vercel.app/api/save-kpi';

// Replace getBranchDataFromSheet with this:
function getBranchDataFromSheet(branchCode) {
  try {
    const url = API_BASE_URL + '?branch=' + encodeURIComponent(branchCode);
    const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    
    if (response.getResponseCode() !== 200) {
      Logger.log('API Error: ' + response.getContentText());
      return null;
    }
    
    const result = JSON.parse(response.getContentText());
    
    if (!result.success) {
      return null;
    }
    
    // Transform API response to match your existing format
    return {
      branch: result.branch,
      et_days: 20, // Set your target
      total: result.total,
      week1: result.week1,
      week2: result.week2,
      week3: result.week3,
      week4: result.week4,
      week5: result.week5,
      remark: ''
    };
  } catch (error) {
    Logger.log('Error fetching branch data: ' + error.toString());
    return null;
  }
}

// Replace getAllBranchesData with this:
function getAllBranchesData() {
  try {
    const url = API_BASE_URL + '?action=all';
    const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    
    if (response.getResponseCode() !== 200) {
      Logger.log('API Error: ' + response.getContentText());
      return [];
    }
    
    const result = JSON.parse(response.getContentText());
    
    if (!result.success) {
      return [];
    }
    
    // Transform API response to match your existing format
    return result.branches.map((branch, index) => ({
      no: index + 1,
      branch: branch.branch,
      et_days: 20, // Set your target
      total: branch.total,
      week1: branch.weeks['1'],
      week2: branch.weeks['2'],
      week3: branch.weeks['3'],
      week4: branch.weeks['4'],
      week5: branch.weeks['5'],
      remark: ''
    }));
  } catch (error) {
    Logger.log('Error fetching all branches: ' + error.toString());
    return [];
  }
}
\`\`\`

## Option 2: Direct Telegram Bot (No Apps Script)

You can also call the API directly from your Telegram bot if it's hosted elsewhere:

\`\`\`python
# Python example
import requests

API_BASE_URL = 'https://your-app.vercel.app/api/save-kpi'

def get_branch_data(branch_code):
    response = requests.get(f'{API_BASE_URL}?branch={branch_code}')
    return response.json()

def get_all_branches():
    response = requests.get(f'{API_BASE_URL}?action=all')
    return response.json()
\`\`\`

## Update Steps

1. **Deploy your Next.js app to Vercel** (if not already done)
2. **Copy the deployment URL** (e.g., `https://your-app.vercel.app`)
3. **Update `API_BASE_URL`** in your Google Apps Script with your actual URL
4. **Test the bot** with `/a BAN` command
5. **Verify data** is displayed correctly

## Keep Both Working (Transition Period)

You can keep both systems running during transition:

\`\`\`javascript
function getBranchDataFromSheet(branchCode) {
  // Try API first
  try {
    const url = API_BASE_URL + '?branch=' + encodeURIComponent(branchCode);
    const response = UrlFetchApp.fetch(url, { 
      muteHttpExceptions: true,
      timeout: 5000 // 5 second timeout
    });
    
    if (response.getResponseCode() === 200) {
      const result = JSON.parse(response.getContentText());
      if (result.success) {
        return transformApiResponse(result);
      }
    }
  } catch (error) {
    Logger.log('API failed, falling back to sheets: ' + error.toString());
  }
  
  // Fallback to original sheet method
  return getBranchDataFromSheetOriginal(branchCode);
}
\`\`\`

## Benefits

- No more Google Sheets API limits
- Faster response times
- Real-time data access
- Better error handling
- Easier to scale

## Testing

Test with these Telegram commands:
- `/a BAN` - Should show BAN branch data from Supabase
- `/a all` - Should show all branches from Supabase
- `/compare BAN SVA` - Should compare data from Supabase

All your existing bot commands will continue to work!
