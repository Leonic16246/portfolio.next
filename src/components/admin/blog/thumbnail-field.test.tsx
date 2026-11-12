import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ThumbnailField from './thumbnail-field'
import { POST_IMAGE_MAX_BYTES } from '@/lib/post-images'

const image = (type = 'image/png', size = 4) => new File([new Uint8Array(size)], 'photo.png', { type })

function setup(savedUrl: string | null = null) {
  const onPick = vi.fn()
  const onRemove = vi.fn()
  // applyAccept is off so a file of the wrong type reaches the field, as it does when dragged onto it
  const user = userEvent.setup({ applyAccept: false })
  render(<ThumbnailField savedUrl={savedUrl} onPick={onPick} onRemove={onRemove} />)
  return { user, onPick, onRemove, input: screen.getByLabelText<HTMLInputElement>('Thumbnail') }
}

describe('ThumbnailField', () => {
  it('shows no preview or remove button for a post without a thumbnail', () => {
    setup()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Remove' })).not.toBeInTheDocument()
  })

  it('shows the thumbnail the post already has', () => {
    setup('https://example.com/saved.png')
    expect(screen.getByRole('img', { name: 'Thumbnail preview' })).toHaveAttribute('src', 'https://example.com/saved.png')
  })

  it('previews a picked image and hands it over', async () => {
    const { user, onPick, input } = setup('https://example.com/saved.png')
    const file = image()

    await user.upload(input, file)

    expect(onPick).toHaveBeenCalledExactlyOnceWith(file)
    expect((await screen.findByRole('img')).getAttribute('src')).toMatch(/^data:image\/png;base64,/)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('turns down a file of the wrong type, keeping what was there', async () => {
    const { user, onPick, input } = setup('https://example.com/saved.png')

    await user.upload(input, image('image/svg+xml'))

    expect(screen.getByRole('alert')).toHaveTextContent('Use a JPEG, PNG, WebP or AVIF image')
    expect(onPick).not.toHaveBeenCalled()
    expect(input.value).toBe('')
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/saved.png')
  })

  it('turns down an image that is too large', async () => {
    const { user, onPick, input } = setup()

    await user.upload(input, image('image/png', POST_IMAGE_MAX_BYTES + 1))

    expect(screen.getByRole('alert')).toHaveTextContent('Use an image of 5 MB or less')
    expect(onPick).not.toHaveBeenCalled()
  })

  it('clears an earlier problem once a usable image is picked', async () => {
    const { user, input } = setup()
    await user.upload(input, image('image/svg+xml'))
    await user.upload(input, image())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('removes a picked image', async () => {
    const { user, onRemove, input } = setup()
    await user.upload(input, image())
    await screen.findByRole('img')

    await user.click(screen.getByRole('button', { name: 'Remove' }))

    expect(onRemove).toHaveBeenCalledOnce()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(input.value).toBe('')
  })
})
