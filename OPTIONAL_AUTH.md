# Optional Authentication Setup

If you want to add authentication to restrict access to the KPI form, here are some options.

## Option 1: Simple Password Protection

Add a simple password check before accessing the form.

### 1. Add Password Environment Variable

\`\`\`env
APP_PASSWORD=your_secure_password
\`\`\`

### 2. Create Auth Middleware

\`\`\`typescript
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const password = request.cookies.get('auth_password')?.value
  
  if (password !== process.env.APP_PASSWORD) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: ['/'],
}
\`\`\`

### 3. Create Login Page

\`\`\`typescript
// app/login/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [password, setPassword] = useState('')
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const res = await fetch('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ password }),
      headers: { 'Content-Type': 'application/json' }
    })
    
    if (res.ok) {
      router.push('/')
    } else {
      alert('Invalid password')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={handleLogin} className="p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-4">Login</h1>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          className="w-full p-2 border rounded mb-4"
        />
        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded">
          Login
        </button>
      </form>
    </div>
  )
}
\`\`\`

## Option 2: Role-Based Access with Supabase

For production use with multiple users and role-based access.

### Install Supabase

\`\`\`bash
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
\`\`\`

### Add Environment Variables

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
\`\`\`

### Benefits
- Email/password authentication
- Role-based access control
- User management dashboard
- Password reset functionality
- OAuth providers (Google, GitHub, etc.)

## Option 3: API Key Authentication

Protect API endpoints with API keys.

\`\`\`typescript
// app/api/save-kpi/route.ts
export async function POST(request: NextRequest) {
  const apiKey = request.headers.get('x-api-key')
  
  if (apiKey !== process.env.API_KEY) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }
  
  // ... rest of the code
}
\`\`\`

## Recommendation

**For internal team use**: Simple password protection (Option 1)
**For multiple users with different access levels**: Supabase (Option 2)
**For API-only access**: API Key (Option 3)
**For public form with data privacy**: No authentication needed, data is already protected

Since your use case is internal team KPI tracking, I recommend starting without authentication or using simple password protection if needed.
