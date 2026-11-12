import type { SupabaseClient } from '@supabase/supabase-js'

/** The public storage bucket that holds the images of blog posts. */
export const POST_IMAGES_BUCKET = 'post-images'

export const POST_IMAGE_MAX_BYTES = 5 * 1024 * 1024

// The image types a post may use, with the extension each is stored under.
// SVG is left out on purpose: it can carry scripts, and the bucket is public.
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

export const POST_IMAGE_TYPES = Object.keys(EXTENSIONS)

/** The public address of an image in the post images bucket. */
export function postImageUrl(path: string): string {
  // Resolved against the project URL rather than appended to it, so a trailing slash there does not double up
  return new URL(`/storage/v1/object/public/${POST_IMAGES_BUCKET}/${path}`, process.env.NEXT_PUBLIC_SUPABASE_URL).href
}

/** Why a file cannot be used as a post image, or null when it can. The bucket enforces the same limits. */
export function postImageProblem(file: { type: string; size: number }): string | null {
  if (!Object.hasOwn(EXTENSIONS, file.type)) return 'Use a JPEG, PNG, WebP or AVIF image'
  if (file.size > POST_IMAGE_MAX_BYTES) return 'Use an image of 5 MB or less'
  return null
}

/** Uploads an image under a new unique name and returns its path in the bucket. */
export async function uploadPostImage(supabase: SupabaseClient, file: File): Promise<string> {
  const problem = postImageProblem(file)
  if (problem) throw new Error(problem)

  const path = `${crypto.randomUUID()}.${EXTENSIONS[file.type]}`
  const { error } = await supabase.storage.from(POST_IMAGES_BUCKET).upload(path, file, {
    contentType: file.type,
    // A name is never reused, so the image behind it never changes
    cacheControl: '31536000',
  })
  if (error) throw error
  return path
}

export async function removePostImage(supabase: SupabaseClient, path: string): Promise<void> {
  const { data, error } = await supabase.storage.from(POST_IMAGES_BUCKET).remove([path])
  if (error) throw error
  // Storage reports a removal its access rules blocked, or of a file that is not there, as a
  // success that removed nothing
  if (!data?.length) throw new Error(`No image was removed for ${path}`)
}

/**
 * Clears out an image no post points at any more. Never throws: a failure only leaves a stray
 * file behind, which must not undo or block whatever the image was being cleared out for.
 */
export async function discardPostImage(supabase: SupabaseClient, path: string): Promise<void> {
  try {
    await removePostImage(supabase, path)
  } catch (error) {
    console.error('Error removing post image:', error)
  }
}
