/**
 * Database service boundary for Supabase / PostgreSQL persistence.
 * Reads public environment configuration safely without exposing service-role secrets.
 */

export interface SupabaseStatus {
  configured: boolean;
  urlPresent: boolean;
  anonKeyPresent: boolean;
}

export function getSupabaseStatus(): SupabaseStatus {
  const urlPresent = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKeyPresent = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return {
    configured: urlPresent && anonKeyPresent,
    urlPresent,
    anonKeyPresent,
  };
}
