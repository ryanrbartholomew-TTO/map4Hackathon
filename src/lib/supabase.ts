/**
 * Supabase client. Uses env placeholders so you can paste real keys locally.
 * Add .env with EXPO_PUBLIC_SUPABASE_* and ensure .env is in .gitignore and .aiexclude.
 */

import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

if (typeof __DEV__ !== 'undefined' && __DEV__ && url) {
  const redacted = url.replace(/https:\/\/([^.]+)\./, 'https://$1***.');
  console.log('[Supabase] URL (dev):', redacted, '| anon key set:', !!anonKey);
}

export const supabase = createClient(url, anonKey);
