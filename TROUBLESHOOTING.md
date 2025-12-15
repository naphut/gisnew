# Troubleshooting Guide

## Error: "Unexpected token '<', <!DOCTYPE ... is not valid JSON"

This error means your Google Apps Script is returning HTML instead of JSON.

### Root Cause
Your Apps Script is NOT properly deployed as a Web App, or the deployment has wrong permissions.

### Solution

1. **Open Your Google Apps Script**
   - Go to https://script.google.com
   - Open your KPI project

2. **Add the Integration Code**
   - Copy ALL code from `scripts/apps-script-integration.gs`
   - Paste it into your existing Apps Script file
   - Make sure the `doPost` and `doGet` functions are updated

3. **Deploy as Web App**
   - Click "Deploy" > "New deployment"
   - Click the gear icon ⚙️ next to "Select type"
   - Choose "Web app"
   - Fill in:
     - Description: "KPI Web App v1"
     - Execute as: "Me (your email)"
     - Who has access: **"Anyone"** ← THIS IS CRITICAL
   - Click "Deploy"

4. **Copy the Web App URL**
   - You'll get a URL like: `https://script.google.com/macros/s/AKfycby.../exec`
   - Make sure it ends with `/exec` (not `/dev`)

5. **Update Your .env.local**
   \`\`\`bash
   GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_ID_HERE/exec
   \`\`\`

6. **Restart Your Dev Server**
   \`\`\`bash
   # Stop the server (Ctrl+C)
   npm run dev
   \`\`\`

7. **Test the Deployment**
   - Open the Apps Script URL in your browser
   - You should see: "🤖 KPI System Status: Active"
   - If you see HTML error page, the deployment is wrong

### Common Mistakes

**Mistake 1: Using /dev URL**
- Wrong: `https://script.google.com/.../dev`
- Right: `https://script.google.com/.../exec`

**Mistake 2: Wrong Permissions**
- Must be "Anyone" not "Only myself"
- Check: Deploy > Manage deployments > Edit > Who has access

**Mistake 3: Not Saving Before Deploy**
- Always save (Ctrl+S) before deploying

**Mistake 4: Using Old Deployment**
- Delete old deployments: Deploy > Manage deployments > Archive
- Create new deployment with correct settings

### Verify Your Setup

Run this in Apps Script:
\`\`\`javascript
function getWebAppUrl() {
  const url = ScriptApp.getService().getUrl();
  Logger.log("Web App URL: " + url);
  Logger.log("\nAdd this to .env.local:");
  Logger.log("GOOGLE_APPS_SCRIPT_URL=" + url);
  return url;
}
\`\`\`

Then run: `getWebAppUrl` from the function dropdown and check the logs.

### Still Not Working?

1. **Check Apps Script logs**
   - In Apps Script: View > Logs
   - Look for error messages

2. **Test with curl**
   \`\`\`bash
   curl "https://script.google.com/macros/s/YOUR_ID/exec"
   \`\`\`
   Should return text starting with "🤖 KPI System Status"

3. **Enable CORS (if needed for local dev)**
   - Uncomment CORS headers in `createJsonResponse` function
   - Redeploy

4. **Contact Support**
   - Share the Apps Script execution logs
   - Share the exact URL you're using
