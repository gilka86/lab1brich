import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !publishableKey) {
  throw new Error(
    'Не указаны SUPABASE_URL или SUPABASE_PUBLISHABLE_KEY'
  )
}

const authOptions = {
  autoRefreshToken: false,
  persistSession: false,
  detectSessionInUrl: false,
}

export const authClient = createClient(
  supabaseUrl,
  publishableKey,
  {
    auth: authOptions,
  }
)

export function createUserClient(token: string) {
  return createClient(
    supabaseUrl!,
    publishableKey!,
    {
      accessToken: async () => token,
      auth: authOptions,
    }
  )
}