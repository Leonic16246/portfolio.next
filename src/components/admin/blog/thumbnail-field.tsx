'use client'

import { useRef, useState } from 'react'
import Button from '@/components/button/button'
import { POST_IMAGE_TYPES, postImageProblem } from '@/lib/post-images'

interface ThumbnailFieldProps {
  /** The address of the thumbnail the post already has, if any. */
  savedUrl: string | null
  /** Called with an image that was picked and passed the checks. */
  onPick: (file: File) => void
  /** Called when the thumbnail was taken off the post, whether it was saved or just picked. */
  onRemove: () => void
}

/** Picks the thumbnail of a post, with a preview. The image itself is left for the form to upload. */
export default function ThumbnailField({ savedUrl, onPick, onRemove }: ThumbnailFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  // The latest pick, so a slow read of an earlier one cannot replace its preview
  const pickedRef = useRef<File | null>(null)
  const [pickedUrl, setPickedUrl] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  const previewUrl = pickedUrl ?? savedUrl

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const fileProblem = postImageProblem(file)
    setProblem(fileProblem)
    if (fileProblem) {
      // Keep whatever was there before, rather than showing the name of a file that will not be used
      e.target.value = ''
      return
    }

    pickedRef.current = file
    onPick(file)

    const reader = new FileReader()
    reader.onload = () => {
      if (pickedRef.current === file && typeof reader.result === 'string') setPickedUrl(reader.result)
    }
    reader.readAsDataURL(file)
  }

  function handleRemove() {
    pickedRef.current = null
    setPickedUrl(null)
    setProblem(null)
    if (inputRef.current) inputRef.current.value = ''
    onRemove()
  }

  return (
    <div>
      <label htmlFor="thumbnail" className="block font-geist-mono text-sm uppercase text-white/70">
        Thumbnail
      </label>

      {previewUrl && (
        <div className="mt-2 aspect-video w-full max-w-sm overflow-hidden rounded-lg border border-white/10 bg-black/40">
          {/* A plain <img>: this is a local preview or the full original, neither of which next/image should process */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Thumbnail preview" className="h-full w-full object-cover" />
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-4">
        <input
          ref={inputRef}
          id="thumbnail"
          type="file"
          accept={POST_IMAGE_TYPES.join(',')}
          onChange={handleChange}
          aria-describedby={problem ? 'thumbnail-help thumbnail-problem' : 'thumbnail-help'}
          className="min-w-0 max-w-full text-sm text-white/70 file:mr-4 file:cursor-pointer file:rounded-lg file:border-2 file:border-solid file:border-white/10 file:bg-transparent file:px-5 file:py-2.5 file:text-base file:text-white/90 file:transition hover:file:border-white/20"
        />
        {previewUrl && <Button onClick={handleRemove}>Remove</Button>}
      </div>

      <p id="thumbnail-help" className="mt-2 text-white/50">
        Shown with the post on the blog page. JPEG, PNG, WebP or AVIF, up to 5 MB.
      </p>
      {problem && (
        <p id="thumbnail-problem" role="alert" className="mt-2 font-geist-mono text-sm text-red-400/90">
          {problem}
        </p>
      )}
    </div>
  )
}
