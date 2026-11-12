import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { deletePost } from './posts'

type Row = { thumbnail_path: string | null }

function fakeClient(result: { data: Row[] | null; error: Error | null }, removeError: Error | null = null) {
  const eq = vi.fn((_column: string, _value: string) => ({ select: () => ({ overrideTypes: async () => result }) }))
  const remove = vi.fn(async (paths: string[]) => ({ data: removeError ? null : paths.map((name) => ({ name })), error: removeError }))
  const client = {
    from: () => ({ delete: () => ({ eq }) }),
    storage: { from: () => ({ remove }) },
  } as unknown as SupabaseClient
  return { client, eq, remove }
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => vi.restoreAllMocks())

describe('deletePost', () => {
  it('deletes the post by id', async () => {
    const { client, eq, remove } = fakeClient({ data: [{ thumbnail_path: null }], error: null })
    expect(await deletePost(client, 'post-1')).toBe(true)
    expect(eq).toHaveBeenCalledWith('id', 'post-1')
    expect(remove).not.toHaveBeenCalled()
  })

  it('clears out the thumbnail of the post it deleted, before it resolves', async () => {
    const { client, remove } = fakeClient({ data: [{ thumbnail_path: 'old.png' }], error: null })
    expect(await deletePost(client, 'post-1')).toBe(true)
    expect(remove).toHaveBeenCalledExactlyOnceWith(['old.png'])
  })

  it('still counts as deleted when the thumbnail cannot be cleared out', async () => {
    const { client } = fakeClient({ data: [{ thumbnail_path: 'old.png' }], error: null }, new Error('not allowed'))
    expect(await deletePost(client, 'post-1')).toBe(true)
    expect(console.error).toHaveBeenCalled()
  })

  it('says so when no post was deleted', async () => {
    const { client, remove } = fakeClient({ data: [], error: null })
    expect(await deletePost(client, 'post-1')).toBe(false)
    expect(remove).not.toHaveBeenCalled()
  })

  it('throws when the delete fails', async () => {
    const { client, remove } = fakeClient({ data: null, error: new Error('boom') })
    await expect(deletePost(client, 'post-1')).rejects.toThrow('boom')
    expect(remove).not.toHaveBeenCalled()
  })
})
