// Both of these are meant to be public — they identify the project, not a
// secret. Row Level Security (see supabase/schema.sql) is what actually
// protects user data, not the secrecy of this key.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}
