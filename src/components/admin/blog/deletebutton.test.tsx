import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DeleteButton from './deletebutton'

const mocks = vi.hoisted(() => ({
  deletePost: vi.fn(async (_client: unknown, _id: string): Promise<boolean> => true),
  refresh: vi.fn(),
}))

vi.mock('@/lib/posts', () => ({ deletePost: mocks.deletePost }))
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({}) }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mocks.refresh }) }))

const press = () => userEvent.setup().click(screen.getByRole('button'))

beforeEach(() => {
  vi.clearAllMocks()
  mocks.deletePost.mockResolvedValue(true)
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  vi.spyOn(window, 'alert').mockImplementation(() => {})
})

afterEach(() => vi.restoreAllMocks())

describe('DeleteButton', () => {
  it('does nothing when the confirmation is turned down', async () => {
    vi.mocked(window.confirm).mockReturnValue(false)
    render(<DeleteButton postId="post-1" />)
    await press()
    expect(mocks.deletePost).not.toHaveBeenCalled()
  })

  it('deletes the post and refreshes the list', async () => {
    render(<DeleteButton postId="post-1" />)
    await press()
    await waitFor(() => expect(mocks.refresh).toHaveBeenCalledOnce())
    expect(mocks.deletePost).toHaveBeenCalledExactlyOnceWith(expect.anything(), 'post-1')
    expect(window.alert).not.toHaveBeenCalled()
  })

  it('cannot be pressed again while the delete is under way', async () => {
    let finish = (_: boolean) => {}
    mocks.deletePost.mockReturnValue(new Promise<boolean>((resolve) => { finish = resolve }))
    render(<DeleteButton postId="post-1" />)

    await press()
    expect(screen.getByRole('button', { name: 'Deleting...' })).toBeDisabled()

    finish(true)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Delete' })).toBeEnabled())
  })

  it('says so when no post was deleted, and still refreshes so a post that is already gone leaves the list', async () => {
    mocks.deletePost.mockResolvedValue(false)
    render(<DeleteButton postId="post-1" />)
    await press()
    await waitFor(() => expect(window.alert).toHaveBeenCalledWith(expect.stringMatching(/not deleted.*already be gone.*permission/)))
    expect(mocks.refresh).toHaveBeenCalledOnce()
  })

  it('reports a failed delete without refreshing', async () => {
    mocks.deletePost.mockRejectedValue(new Error('boom'))
    render(<DeleteButton postId="post-1" />)
    await press()
    await waitFor(() => expect(window.alert).toHaveBeenCalledWith('Error deleting post: boom'))
    expect(mocks.refresh).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Delete' })).toBeEnabled()
  })
})
