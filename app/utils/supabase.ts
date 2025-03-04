import { createBrowserClient } from '@supabase/ssr'
import { Database } from '../types/supabase'

const validateSupabaseCredentials = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

  if (!url) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL is not defined in your environment variables.'
    )
  }

  if (!key) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_ANON_KEY is not defined in your environment variables.'
    )
  }

  try {
    new URL(url)
  } catch {
    throw new Error(
      `NEXT_PUBLIC_SUPABASE_URL is invalid: ${url}. Please provide a valid URL.`
    )
  }

  return { url, key }
}

const { url, key } = validateSupabaseCredentials()

export const createSupabaseClient = () => createBrowserClient<Database>(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  },
  global: {
    headers: {
      'x-my-custom-header': 'my-app-name',
    },
  },
}) 