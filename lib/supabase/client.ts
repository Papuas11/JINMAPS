import { createBrowserClient } from '@supabase/ssr';

const fallbackUrl = 'http://127.0.0.1:54321';
const fallbackKey = 'public-anon-key';

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || fallbackUrl;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || fallbackKey;

  return createBrowserClient(url, key);
}
