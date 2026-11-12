import { describe, it, expect, vi, afterEach } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { POST_IMAGE_MAX_BYTES, postImageProblem, postImageUrl, removePostImage, uploadPostImage } from './post-images'

/** A client whose storage calls are recorded and answer with the given errors. */
function fakeClient({ uploadError = null, removeError = null }: { uploadError?: Error | null; removeError?: Error | null } = {}) {
  const upload = vi.fn().mockResolvedValue({ data: null, error: uploadError })
  const remove = vi.fn().mockResolvedValue({ data: null, error: removeError })
  const from = vi.fn(() => ({ upload, remove }))
  return { client: { storage: { from } } as unknown as SupabaseClient, from, upload, remove }
}

const image = (type = 'image/png', size = 4) => new File([new Uint8Array(size)], 'photo', { type })

afterEach(() => vi.unstubAllEnvs())

describe('postImageUrl', () => {
  it('builds the public address of a path in the bucket', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://project.supabase.co')
    expect(postImageUrl('abc.png')).toBe('https://project.supabase.co/storage/v1/object/public/post-images/abc.png')
  })

  it('builds the same address when the project URL ends with a slash', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://project.supabase.co/')
    expect(postImageUrl('abc.png')).toBe('https://project.supabase.co/storage/v1/object/public/post-images/abc.png')
  })
})

describe('postImageProblem', () => {
  it('accepts the supported image types', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp', 'image/avif']) {
      expect(postImageProblem({ type, size: 1000 })).toBeNull()
    }
  })

  it('rejects other types, SVG among them', () => {
    expect(postImageProblem({ type: 'image/svg+xml', size: 1000 })).toMatch(/JPEG, PNG, WebP or AVIF/)
    expect(postImageProblem({ type: 'application/pdf', size: 1000 })).toMatch(/JPEG, PNG, WebP or AVIF/)
    expect(postImageProblem({ type: '', size: 1000 })).toMatch(/JPEG, PNG, WebP or AVIF/)
  })

  it('rejects an image over the size limit, but not one right at it', () => {
    expect(postImageProblem({ type: 'image/png', size: POST_IMAGE_MAX_BYTES })).toBeNull()
    expect(postImageProblem({ type: 'image/png', size: POST_IMAGE_MAX_BYTES + 1 })).toMatch(/5 MB/)
  })
})

describe('uploadPostImage', () => {
  it('uploads under a new unique name with the matching extension, and returns the path', async () => {
    const { client, from, upload } = fakeClient()
    const file = image('image/jpeg')

    const path = await uploadPostImage(client, file)

    expect(path).toMatch(/^[0-9a-f-]{36}\.jpg$/)
    expect(from).toHaveBeenCalledWith('post-images')
    expect(upload).toHaveBeenCalledWith(path, file, { contentType: 'image/jpeg', cacheControl: '31536000' })
    expect(await uploadPostImage(client, file)).not.toBe(path)
  })

  it('refuses a file that fails the checks, without uploading it', async () => {
    const { client, upload } = fakeClient()
    await expect(uploadPostImage(client, image('image/svg+xml'))).rejects.toThrow(/JPEG, PNG, WebP or AVIF/)
    expect(upload).not.toHaveBeenCalled()
  })

  it('throws when the upload fails', async () => {
    const { client } = fakeClient({ uploadError: new Error('not allowed') })
    await expect(uploadPostImage(client, image())).rejects.toThrow('not allowed')
  })
})

describe('removePostImage', () => {
  it('removes the path from the bucket', async () => {
    const { client, from, remove } = fakeClient()
    await removePostImage(client, 'abc.png')
    expect(from).toHaveBeenCalledWith('post-images')
    expect(remove).toHaveBeenCalledWith(['abc.png'])
  })

  it('throws when the removal fails', async () => {
    const { client } = fakeClient({ removeError: new Error('not allowed') })
    await expect(removePostImage(client, 'abc.png')).rejects.toThrow('not allowed')
  })
})
