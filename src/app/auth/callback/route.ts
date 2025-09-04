import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const nextParam = searchParams.get('next') ?? '/'

  // Simple safety: avoid open-redirects by allowing only internal paths
  const nextPath = nextParam.startsWith('/') ? nextParam : '/'

  if (code) {
    try {
      // IMPORTANT: await the async createClient()
      const supabase = await createClient() // useRequest=true by default (request-scoped)
      const { error } = await supabase.auth.exchangeCodeForSession(code)

      if (!error) {
        const forwardedHost = request.headers.get('x-forwarded-host') // original host (if behind LB)
        const isLocalEnv = process.env.NODE_ENV === 'development'

        if (isLocalEnv) {
          return NextResponse.redirect(`${origin}${nextPath}`)
        } else if (forwardedHost) {
          return NextResponse.redirect(`https://${forwardedHost}${nextPath}`)
        } else {
          return NextResponse.redirect(`${origin}${nextPath}`)
        }
      } else {
        // Optionally log error for debugging
        console.error('Supabase auth exchange error:', error)
      }
    } catch (err) {
      console.error('Auth callback error:', err)
    }
  }

  // On any failure, send user to a helpful error page
  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
