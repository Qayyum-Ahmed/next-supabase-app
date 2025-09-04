import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

type CreateClientOpts = { useRequest?: boolean }

export async function createClient({ useRequest = true }: CreateClientOpts = {}) {
  const cookieStore = useRequest ? await cookies() : undefined

  const cookieInterface = {
    get(name: string) {
      return cookieStore ? cookieStore.get(name)?.value : undefined
    },
    set(name: string, value: string, options: CookieOptions) {
      if (!cookieStore) {
        return
      }
      try {
        cookieStore.set({ name, value, ...options })
      } catch (err) {
        // ignore set from a server component if that's expected in your flow
      }
    },
    remove(name: string, options: CookieOptions) {
      if (!cookieStore) return
      try {
        cookieStore.set({ name, value: '', ...options })
      } catch (err) {
        // ignore
      }
    },
  }

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: cookieInterface,
    }
  )
}
