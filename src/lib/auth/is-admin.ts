import type { SupabaseClient } from '@supabase/supabase-js'

// Throws when the check itself fails, so callers can't mistake an outage for "not an admin"
export async function isAdmin(supabase: SupabaseClient): Promise<boolean> {
  const { data, error } = await supabase.rpc('is_admin')
  if (error) throw error
  return data === true
}
