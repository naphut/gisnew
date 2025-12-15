# Supabase Setup Guide

Your KPI Daily Form now uses Supabase for data storage instead of Google Sheets/Apps Script.

## Quick Setup (3 steps)

### Step 1: Run Database Migration

The SQL script has been created. You need to execute it:

1. Open your v0 chat
2. Look for the file `scripts/001_create_kpi_tables.sql` 
3. Click the "Run" button that appears next to the SQL script
4. Wait for confirmation that the tables were created

**OR** if the Run button doesn't appear:

1. Go to your Supabase project at https://supabase.com/dashboard
2. Click on "SQL Editor" in the left sidebar
3. Copy the contents of `scripts/001_create_kpi_tables.sql`
4. Paste into the SQL Editor
5. Click "Run"

### Step 2: Verify Environment Variables

Your Supabase environment variables are already configured in this project:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- And other Supabase/Postgres variables

No action needed here - they're already set up!

### Step 3: Test the Form

1. Start your dev server: `npm run dev` (if not already running)
2. Open the KPI form
3. Select a branch, week, status, and some dates
4. Click "រក្សាទុកទិន្នន័យ" (Save)
5. You should see a success message

## Database Schema

The `kpi_data` table structure:
- `id` - UUID primary key
- `branch` - Branch name (e.g., "បាត់ដំបង (BAT)")
- `date` - Date of the KPI entry
- `status` - Either "OK" or "NO"
- `week_number` - Week number (1-5)
- `month` - Month number (1-12)
- `year` - Year (e.g., 2025)
- `created_at` - Timestamp when created
- `updated_at` - Timestamp when last updated

## Telegram Bot Integration

Your Telegram bot can now query the data via API:

### Get Specific Branch Data
\`\`\`bash
GET /api/save-kpi?branch=BAN&month=12&year=2025
\`\`\`

Response:
\`\`\`json
{
  "success": true,
  "branch": "BAN",
  "month": 12,
  "year": 2025,
  "total": 15,
  "week1": 3,
  "week2": 4,
  "week3": 5,
  "week4": 3,
  "week5": 0,
  "entries": [...]
}
\`\`\`

### Get All Branches Summary
\`\`\`bash
GET /api/save-kpi?action=all&month=12&year=2025
\`\`\`

Response:
\`\`\`json
{
  "success": true,
  "month": 12,
  "year": 2025,
  "branches": [
    {
      "branch": "BAN",
      "total": 15,
      "weeks": { "1": 3, "2": 4, "3": 5, "4": 3, "5": 0 }
    },
    ...
  ]
}
\`\`\`

## Update Your Google Apps Script (Optional)

If you want to keep your existing Telegram bot working without changes, you can update your Google Apps Script to fetch data from your Next.js API instead of directly from sheets:

\`\`\`javascript
function getBranchDataFromAPI(branchCode) {
  const apiUrl = 'https://your-app.vercel.app/api/save-kpi?branch=' + branchCode;
  const response = UrlFetchApp.fetch(apiUrl);
  const data = JSON.parse(response.getContentText());
  return data;
}
\`\`\`

## Benefits of Supabase

- **More Reliable**: No Google Apps Script deployment issues
- **Real-time**: Instant updates without refresh delays
- **Scalable**: Built for production workloads
- **Better Performance**: Optimized database queries with indexes
- **Row Level Security**: Built-in security policies
- **Easy to Query**: Standard SQL and REST API

## Troubleshooting

### "relation kpi_data does not exist"
Run the SQL migration script from Step 1.

### "permission denied for table kpi_data"
The RLS policies should allow public access. Check that the policies were created correctly in the SQL script.

### Data not showing in form
1. Check browser console for errors
2. Verify the SQL script was executed successfully
3. Try inserting a test row directly in Supabase SQL Editor:
\`\`\`sql
INSERT INTO kpi_data (branch, date, status, week_number, month, year)
VALUES ('TEST', '2025-12-01', 'OK', 1, 12, 2025);
\`\`\`

## Next Steps

1. Run the SQL migration
2. Test the form
3. Update your Telegram bot to use the new API endpoints
4. Enjoy reliable KPI tracking!
