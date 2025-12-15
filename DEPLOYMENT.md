# Deployment Guide

## Deploy to Vercel (Recommended)

Vercel provides the best hosting for Next.js applications with zero configuration.

### Method 1: Deploy via GitHub (Recommended)

1. **Push to GitHub**
   \`\`\`bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/kpi-form.git
   git push -u origin main
   \`\`\`

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repository
   - Vercel will auto-detect Next.js

3. **Add Environment Variables**
   In Vercel dashboard:
   - Go to Project Settings > Environment Variables
   - Add:
     \`\`\`
     GOOGLE_API_KEY=your_api_key
     GOOGLE_SHEETS_ID=your_spreadsheet_id
     \`\`\`

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Get your URL: `https://your-app.vercel.app`

### Method 2: Deploy via Vercel CLI

\`\`\`bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name? kpi-form
# - Directory? ./
# - Override settings? No

# Add environment variables
vercel env add GOOGLE_API_KEY
vercel env add GOOGLE_SHEETS_ID

# Deploy to production
vercel --prod
\`\`\`

## Deploy to Other Platforms

### Netlify

1. Install Netlify CLI:
   \`\`\`bash
   npm i -g netlify-cli
   \`\`\`

2. Build and deploy:
   \`\`\`bash
   npm run build
   netlify deploy --prod --dir=.next
   \`\`\`

3. Add environment variables in Netlify dashboard

### Docker

\`\`\`dockerfile
# Dockerfile
FROM node:20-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Build
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
\`\`\`

Build and run:
\`\`\`bash
docker build -t kpi-form .
docker run -p 3000:3000 \
  -e GOOGLE_API_KEY=your_key \
  -e GOOGLE_SHEETS_ID=your_id \
  kpi-form
\`\`\`

## Post-Deployment

### 1. Test Your Deployment

\`\`\`bash
# Test the main page
curl https://your-app.vercel.app

# Test API endpoint
curl https://your-app.vercel.app/api/save-kpi?action=all
\`\`\`

### 2. Update Telegram Bot

In your Google Apps Script bot, update the URL:
\`\`\`javascript
const WEB_APP_URL = "https://your-app.vercel.app";
\`\`\`

### 3. Configure CORS (if needed)

If you need to allow other domains to access your API, create `middleware.ts`:

\`\`\`typescript
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const response = NextResponse.next()
  
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type')
  
  return response
}

export const config = {
  matcher: '/api/:path*',
}
\`\`\`

### 4. Set Up Monitoring

In Vercel dashboard:
- Enable Analytics
- Set up Error Monitoring
- Configure Deployment Protection (optional)

## Continuous Deployment

Once connected to GitHub, Vercel automatically:
- Deploys on every push to `main` branch
- Creates preview deployments for pull requests
- Runs build checks before deploying

To trigger a deployment:
\`\`\`bash
git add .
git commit -m "Update feature"
git push origin main
\`\`\`

## Custom Domain

1. Go to Vercel dashboard > Domains
2. Add your domain
3. Configure DNS:
   \`\`\`
   Type: A
   Name: @
   Value: 76.76.21.21

   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   \`\`\`

## Troubleshooting

### Build fails
- Check package.json dependencies
- Verify Node.js version (use 20.x)
- Check build logs in Vercel dashboard

### Environment variables not working
- Verify they're set in Vercel dashboard
- Redeploy after adding variables
- Check variable names match exactly

### API returns 404
- Verify API routes are in `app/api/` directory
- Check deployment includes all files
- Review Vercel function logs

## Security Checklist

- [ ] Environment variables stored securely in Vercel
- [ ] Google Sheets API key restricted to your domain
- [ ] HTTPS enabled (automatic with Vercel)
- [ ] Spreadsheet permissions configured correctly
- [ ] API rate limiting configured (optional)
- [ ] Error messages don't expose sensitive data

## Performance Optimization

Vercel automatically handles:
- Edge caching
- Image optimization
- Static asset compression
- Global CDN distribution

For better performance:
1. Use ISR (Incremental Static Regeneration) for data pages
2. Implement proper loading states
3. Add service worker for offline support (optional)

## Backup Strategy

1. **Code**: Version controlled in GitHub
2. **Data**: Lives in Google Sheets (already backed up by Google)
3. **Environment Variables**: Document in password manager

## Cost Estimation

**Vercel Free Tier:**
- 100GB bandwidth/month
- Unlimited deployments
- Unlimited team members
- Free SSL certificates

**Google Sheets API:**
- 60 read requests/minute/user (free)
- 60 write requests/minute/user (free)

For most use cases, this will remain free.
