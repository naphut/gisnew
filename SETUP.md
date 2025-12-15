# KPI Daily Form - Setup Guide

This is a React web application for KPI data entry that stores data to Google Sheets and integrates with Telegram Bot.

## Features

- 📊 Beautiful, modern KPI form interface with Khmer language support
- 📅 Interactive calendar for date selection
- 🏢 Multi-branch support (25 branches)
- ✅ Status tracking (OK/NO)
- 📱 Fully responsive design
- 🌙 Dark mode support
- 📡 Google Apps Script integration for data storage
- 🤖 Telegram Bot integration for querying data

## Quick Start

### 1. Clone and Install

\`\`\`bash
git clone <your-repo>
cd kpi-form
npm install
\`\`\`

### 2. Configure Google Apps Script Integration

#### Option A: Use Your Existing Apps Script (RECOMMENDED)

Since you already have a working Google Apps Script with Telegram Bot, we'll use that!

**Step 2.1: Update Your Apps Script**

1. Open your Google Apps Script project
2. Add these new functions to handle web app requests:

\`\`\`javascript
// Add to your existing script
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // Handle KPI save requests from web app
    if (data.action === "saveKpiData") {
      const result = saveKpiDataSimple(data.data);
      return ContentService.createTextOutput(
        JSON.stringify(result)
      ).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Handle Telegram bot (existing code)
    
  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({ success: false, message: error.message })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  const params = e.parameter;
  
  // Handle branch data request
  if (params.action === "getBranch" && params.branch) {
    const branchData = getBranchDataFromSheet(params.branch);
    return ContentService.createTextOutput(
      JSON.stringify({ success: true, data: branchData })
    ).setMimeType(ContentService.MimeType.JSON);
  }
  
  // Handle all branches request
  if (params.action === "getAllBranches") {
    const allData = getAllBranchesData();
    return ContentService.createTextOutput(
      JSON.stringify({ success: true, branches: allData })
    ).setMimeType(ContentService.MimeType.JSON);
  }
  
}
\`\`\`

**Step 2.2: Deploy as Web App**

1. In Apps Script, click **Deploy** > **New deployment**
2. Select type: **Web app**
3. Settings:
   - Execute as: **Me**
   - Who has access: **Anyone** (for web app access)
4. Click **Deploy**
5. Copy the Web App URL (format: `https://script.google.com/macros/s/.../exec`)

**Step 2.3: Set Environment Variable**

Create `.env.local` file:

\`\`\`env
GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
\`\`\`

Replace `YOUR_SCRIPT_ID` with the actual URL from Step 2.2.

#### Option B: Google Sheets API (Advanced)

If you prefer direct Google Sheets API access:

1. Create Google Cloud Project
2. Enable Google Sheets API
3. Create API Key
4. Set environment variables:
   \`\`\`env
   GOOGLE_API_KEY=your_api_key
   GOOGLE_SHEETS_ID=your_spreadsheet_id
   \`\`\`

See [ADVANCED_SETUP.md](./ADVANCED_SETUP.md) for details.

### 3. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000)

### 4. Test the Integration

1. Select a branch from the dropdown
2. Choose a week
3. Select OK or NO status
4. Click on calendar days
5. Click "រក្សាទុកទិន្នន័យ" (Save Data)
6. Check your Google Sheet to verify data was saved

### 5. Deploy to Vercel

\`\`\`bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variable in Vercel dashboard:
# GOOGLE_APPS_SCRIPT_URL = your_apps_script_url
\`\`\`

## Telegram Bot Integration

Your existing Telegram Bot will continue to work! The bot can now:

1. Read data from the same Google Sheet
2. Optionally call the web API for data (faster)

See [TELEGRAM_BOT_INTEGRATION.md](./TELEGRAM_BOT_INTEGRATION.md) for details.

## API Endpoints

### POST /api/save-kpi
Save KPI data through Apps Script

**Request:**
\`\`\`json
{
  "branch": "បន្ទាយមានជ័យ (BAN)",
  "week": 1,
  "status": "OK",
  "dates": ["2024-01-01", "2024-01-02"],
  "month": 1,
  "year": 2024
}
\`\`\`

### GET /api/save-kpi?branch=BAN
Get KPI data for specific branch

### GET /api/save-kpi?action=all
Get KPI data for all branches

## Troubleshooting

### Error: "GOOGLE_APPS_SCRIPT_URL not configured"
- Verify `.env.local` file exists in project root
- Check the URL format is correct (must end with `/exec`)
- Restart development server: `npm run dev`

### Error: "Apps Script error: 401"
- Redeploy your Apps Script as Web App
- Make sure "Who has access" is set to "Anyone"
- Try using the latest deployment URL

### Error: "Failed to fetch data"
- Check Apps Script deployment is active
- Verify the URL in `.env.local` is correct
- Test the URL directly in browser (should return bot status)

### Data not saving to sheet
- Check your `saveKpiDataSimple` function exists in Apps Script
- Verify sheet name is "KPI_Tracker"
- Check Apps Script execution logs for errors

## Development

\`\`\`bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start
\`\`\`

## Technology Stack

- **Framework**: Next.js 16 with App Router
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Language**: TypeScript
- **Deployment**: Vercel
- **Backend**: Google Apps Script (existing)

## Architecture

\`\`\`
[React Web App] 
    ↓ (HTTP POST/GET)
[Next.js API Routes]
    ↓ (Proxy requests)
[Google Apps Script]
    ↓ (Read/Write)
[Google Sheets]
    ↑ (Queries)
[Telegram Bot]
\`\`\`

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review [TELEGRAM_BOT_INTEGRATION.md](./TELEGRAM_BOT_INTEGRATION.md)
3. Check browser console for errors (F12)
4. Check Apps Script execution logs
5. Contact your development team

## License

Private project for internal use.
