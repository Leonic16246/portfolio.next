import type { SupabaseClient } from '@supabase/supabase-js'
import { discardPostImage } from '@/lib/post-images'

/**
 * Deletes a post, then clears out its thumbnail.
 *
 * Resolves to false when no post was deleted: it was already gone, or the database's access
 * rules keep this user from deleting it. Neither is reported as an error by the database.
 */
export async function deletePost(supabase: SupabaseClient, id: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('posts')
    .delete()
    .eq('id', id)
    .select('thumbnail_path')
    .overrideTypes<{ thumbnail_path: string | null }[], { merge: false }>()

  if (error) throw error
  if (!data?.length) return false

  const thumbnailPath = data[0].thumbnail_path
  // Waited for, so leaving the page straight after cannot cut the removal off
  if (thumbnailPath) await discardPostImage(supabase, thumbnailPath)
  return true
}
