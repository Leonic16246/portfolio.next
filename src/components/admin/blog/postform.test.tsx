import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import { EditorView } from '@codemirror/view'
import userEvent from '@testing-library/user-event'
import PostForm from './postform'

const mocks = vi.hoisted(() => {
  const dbResult = { error: null as { message: string } | null, data: [{ id: 'post-1' }] as { id: string }[] }
  const eq = vi.fn(() => ({ select: async () => dbResult }))
  const update = vi.fn((_: Record<string, unknown>) => ({ eq }))
  const insert = vi.fn(async (_: Record<string, unknown>[]) => dbResult)
  const upload = vi.fn(async (_path: string, _file: File, _options: object) => ({ data: null, error: null }))
  const remove = vi.fn(async (paths: string[]) => ({ data: paths.map((name) => ({ name })), error: null }))
  const push = vi.fn()
  return { dbResult, eq, update, insert, upload, remove, push }
})

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: () => ({ update: mocks.update, insert: mocks.insert }),
    storage: { from: () => ({ upload: mocks.upload, remove: mocks.remove }) },
  }),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push, refresh: vi.fn(), back: vi.fn() }),
}))

const post = {
  id: 'post-1',
  title: 'A post',
  slug: 'a-post',
  content: 'Some content',
  excerpt: 'About it',
  published: true,
  thumbnail_path: 'old.png' as string | null,
}

const image = () => new File([new Uint8Array(4)], 'photo.png', { type: 'image/png' })
const save = (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole('button', { name: /Update Post|Create Post/ }))

beforeEach(() => {
  vi.clearAllMocks()
  mocks.dbResult.error = null
  mocks.dbResult.data = [{ id: 'post-1' }]
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://project.supabase.co')
  vi.spyOn(window, 'alert').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

describe('PostForm thumbnails', () => {
  it('keeps the saved thumbnail when it was not touched', async () => {
    const user = userEvent.setup()
    render(<PostForm userId="user-1" post={post} />)

    await save(user)

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/admin/blog'))
    expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ thumbnail_path: 'old.png' }))
    expect(mocks.upload).not.toHaveBeenCalled()
    expect(mocks.remove).not.toHaveBeenCalled()
  })

  it('uploads a picked thumbnail on save, then removes the one it replaced', async () => {
    const user = userEvent.setup()
    render(<PostForm userId="user-1" post={post} />)

    await user.upload(screen.getByLabelText('Thumbnail'), image())
    expect(mocks.upload).not.toHaveBeenCalled()
    await save(user)

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/admin/blog'))
    const uploadedPath = mocks.upload.mock.calls[0][0]
    expect(uploadedPath).toMatch(/\.png$/)
    expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ thumbnail_path: uploadedPath }))
    expect(mocks.remove).toHaveBeenCalledExactlyOnceWith(['old.png'])
  })

  it('keeps the saved thumbnail when a replacement was picked and then taken back', async () => {
    const user = userEvent.setup()
    render(<PostForm userId="user-1" post={post} />)

    await user.upload(screen.getByLabelText('Thumbnail'), image())
    await user.click(screen.getByRole('button', { name: 'Undo pick' }))
    await save(user)

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/admin/blog'))
    expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ thumbnail_path: 'old.png' }))
    expect(mocks.upload).not.toHaveBeenCalled()
    expect(mocks.remove).not.toHaveBeenCalled()
  })

  it('saves no thumbnail once it was removed, and deletes the old image', async () => {
    const user = userEvent.setup()
    render(<PostForm userId="user-1" post={post} />)

    await user.click(screen.getByRole('button', { name: 'Remove thumbnail' }))
    await save(user)

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/admin/blog'))
    expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ thumbnail_path: null }))
    expect(mocks.remove).toHaveBeenCalledExactlyOnceWith(['old.png'])
  })

  it('makes the user the author of a new post', async () => {
    const user = userEvent.setup()
    const { container } = render(<PostForm userId="user-1" />)

    await user.type(screen.getByLabelText('Title'), 'New post')
    const editor = EditorView.findFromDOM(container.querySelector<HTMLElement>('.cm-editor')!)
    act(() => editor!.dispatch({ changes: { from: 0, insert: 'Some content' } }))
    await save(user)

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/admin/blog'))
    expect(mocks.insert).toHaveBeenCalledWith([expect.objectContaining({ title: 'New post', slug: 'new-post', author_id: 'user-1' })])
  })

  it('leaves the author of an edited post alone', async () => {
    const user = userEvent.setup()
    render(<PostForm userId="someone-else" post={post} />)

    await save(user)

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/admin/blog'))
    expect(mocks.update.mock.calls[0][0]).not.toHaveProperty('author_id')
  })

  it('uploads nothing when the save is stopped for having no content', async () => {
    const user = userEvent.setup()
    render(<PostForm userId="user-1" post={undefined} />)

    await user.type(screen.getByLabelText('Title'), 'New post')
    await user.upload(screen.getByLabelText('Thumbnail'), image())
    await save(user)
    expect(window.alert).toHaveBeenCalledWith('Content is required')
    expect(mocks.upload).not.toHaveBeenCalled()
  })

  it('removes the image it just uploaded when the post fails to save', async () => {
    mocks.dbResult.error = { message: 'duplicate slug' }
    const user = userEvent.setup()
    render(<PostForm userId="user-1" post={post} />)

    await user.upload(screen.getByLabelText('Thumbnail'), image())
    await save(user)

    await waitFor(() => expect(window.alert).toHaveBeenCalledWith('Error saving post: duplicate slug'))
    const uploadedPath = mocks.upload.mock.calls[0][0]
    expect(mocks.remove).toHaveBeenCalledExactlyOnceWith([uploadedPath])
    expect(mocks.push).not.toHaveBeenCalled()
  })

  it('reports an update that changed no post, and keeps the thumbnail the post still points at', async () => {
    mocks.dbResult.data = []
    const user = userEvent.setup()
    render(<PostForm userId="user-1" post={post} />)

    await user.upload(screen.getByLabelText('Thumbnail'), image())
    await save(user)

    await waitFor(() => expect(window.alert).toHaveBeenCalledWith(expect.stringMatching(/was not updated.*permission/)))
    const uploadedPath = mocks.upload.mock.calls[0][0]
    expect(mocks.remove).toHaveBeenCalledExactlyOnceWith([uploadedPath])
    expect(mocks.push).not.toHaveBeenCalled()
  })

  it('does not save the post when the thumbnail fails to upload', async () => {
    mocks.upload.mockResolvedValueOnce({ data: null, error: new Error('too large') as never })
    const user = userEvent.setup()
    render(<PostForm userId="user-1" post={post} />)

    await user.upload(screen.getByLabelText('Thumbnail'), image())
    await save(user)

    await waitFor(() => expect(window.alert).toHaveBeenCalledWith('Error uploading thumbnail: too large'))
    expect(mocks.update).not.toHaveBeenCalled()
    expect(mocks.remove).not.toHaveBeenCalled()
  })
})
