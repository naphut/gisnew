# KPI Daily Form - ទម្រង់បញ្ចូលទិន្នន័យប្រចាំថ្ងៃ

A modern React web application for KPI data entry with Google Sheets integration and Telegram Bot support.

## Overview

This application replaces the Google Apps Script form with a modern, responsive web interface while maintaining compatibility with your existing Telegram Bot system.

### Key Features

- Modern, intuitive UI with Khmer language support
- Interactive calendar for date selection
- Multi-branch KPI tracking (25 branches)
- Real-time data sync with Google Sheets
- Telegram Bot integration for queries
- Mobile-responsive design
- Dark mode support

## Quick Links

- **[Setup Guide](./SETUP.md)** - Installation and configuration
- **[Deployment Guide](./DEPLOYMENT.md)** - Deploy to Vercel
- **[Telegram Bot Integration](./TELEGRAM_BOT_INTEGRATION.md)** - Connect your bot
- **[Optional Authentication](./OPTIONAL_AUTH.md)** - Add security if needed

## Getting Started

1. **Clone and install**
   \`\`\`bash
   npm install
   \`\`\`

2. **Configure environment**
   \`\`\`bash
   cp .env.example .env.local
   # Edit .env.local with your credentials
   \`\`\`

3. **Run development server**
   \`\`\`bash
   npm run dev
   \`\`\`

4. **Deploy to Vercel**
   \`\`\`bash
   vercel
   \`\`\`

See [SETUP.md](./SETUP.md) for detailed instructions.

## Architecture

\`\`\`
Web Form (React) → Next.js API → Google Sheets
                                      ↓
                            Telegram Bot ← Users
\`\`\`

All data flows through the web app API, providing a single source of truth and better error handling.

## Technology Stack

- **Frontend**: Next.js 16, React, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: Google Sheets (via API)
- **Deployment**: Vercel
- **Integration**: Telegram Bot (Google Apps Script)

## Project Structure

\`\`\`
├── app/
│   ├── api/save-kpi/      # API endpoints
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main page
│   └── globals.css         # Global styles
├── components/
│   ├── kpi-form.tsx        # Main form component
│   └── ui/                 # UI components
├── lib/
│   └── google-sheets.ts    # Sheets API client
├── scripts/
│   └── telegram-bot-update.gs  # Bot integration code
└── docs/
    ├── SETUP.md
    ├── DEPLOYMENT.md
    ├── TELEGRAM_BOT_INTEGRATION.md
    └── OPTIONAL_AUTH.md
\`\`\`

## Support

For issues or questions:
1. Check the documentation in the `/docs` folder
2. Review error logs in Vercel dashboard
3. Contact your development team

## License

Private project for internal use.

---

Made with ❤️ for efficient KPI tracking
