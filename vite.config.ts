import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

function pickEnv(
  env: Record<string, string | undefined>,
  keys: string[],
): string {
  for (const key of keys) {
    const val = env[key]?.trim()
    if (val) return val
  }
  return ''
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, process.cwd(), '')
  const mergedEnv: Record<string, string | undefined> = {
    ...process.env,
    ...fileEnv,
  }

  const supabaseUrl = pickEnv(mergedEnv, [
    'SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_URL',
    'VITE_SUPABASE_URL',
  ])
  const supabaseAnonKey = pickEnv(mergedEnv, [
    'SUPABASE_ANON_KEY',
    'SUPABASE_PUBLISHABLE_KEY',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    'VITE_SUPABASE_ANON_KEY',
  ])
  const adminEmails = pickEnv(mergedEnv, [
    'ADMIN_EMAILS',
    'NEXT_PUBLIC_ADMIN_EMAILS',
    'VITE_ADMIN_EMAILS',
  ])

  return {
    plugins: [react(), tailwindcss()],
    define: {
      'import.meta.env.SUPABASE_URL': JSON.stringify(supabaseUrl),
      'import.meta.env.SUPABASE_ANON_KEY': JSON.stringify(supabaseAnonKey),
      'import.meta.env.ADMIN_EMAILS': JSON.stringify(adminEmails),
    },
  }
})
