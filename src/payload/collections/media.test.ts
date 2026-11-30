// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import type { PayloadRequest } from 'payload'
import { Media } from './media'

function fakeReq({ user, posts, projects }: { user?: object; posts: object[]; projects: object[] }) {
  const find = vi.fn(async ({ collection }: { collection: string }) => ({ docs: collection === 'posts' ? posts : projects }))
  const req = { user: user ?? null, context: {}, payload: { find } } as unknown as PayloadRequest
  return { req, find }
}

const read = (req: PayloadRequest) => (Media.access!.read as (args: { req: PayloadRequest }) => unknown)({ req })

describe('media read access', () => {
  it('lets signed-in admins read every upload without looking anything up', async () => {
    const { req, find } = fakeReq({ user: { id: 1 }, posts: [], projects: [] })
    expect(await read(req)).toBe(true)
    expect(find).not.toHaveBeenCalled()
  })

  it("limits visitors to published posts' thumbnails and project images", async () => {
    const { req, find } = fakeReq({ posts: [{ thumbnail: 3 }, { thumbnail: 7 }], projects: [{ image: 7 }, { image: 9 }] })
    expect(await read(req)).toEqual({ id: { in: [3, 7, 9] } })
    expect(find).toHaveBeenCalledWith(expect.objectContaining({ collection: 'posts', where: { and: [{ published: { equals: true } }, { thumbnail: { exists: true } }] } }))
  })

  it('works the list out once per request', async () => {
    const { req, find } = fakeReq({ posts: [{ thumbnail: 3 }], projects: [] })
    await read(req)
    await read(req)
    expect(find).toHaveBeenCalledTimes(2)
  })

  it('gives visitors nothing when the site shows no images', async () => {
    const { req } = fakeReq({ posts: [], projects: [{ image: null }] })
    expect(await read(req)).toBe(false)
  })
})
