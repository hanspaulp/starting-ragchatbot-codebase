import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  console.log('🚀 Middleware triggered for path:', request.nextUrl.pathname)
  
  const res = NextResponse.next()
  const supabase = createMiddlewareClient(
    { req: request, res },
    {
      cookieOptions: {
        name: 'sb-auth',
        path: '/',
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
      }
    }
  )
  
  try {
    await supabase.auth.getSession()
    return res
  } catch (error) {
    console.error('Middleware error:', error)
    return res
  }
}

// Specify which routes the middleware should run on
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
} 