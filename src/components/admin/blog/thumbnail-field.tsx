'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import Button from '@/components/button/button'
import { POST_IMAGE_TYPES, postImageProblem } from '@/lib/post-images'

interface ThumbnailFieldProps {
  /** The address of the thumbnail the post already has, if any. */
  savedUrl: string | null
  /** The image picked to replace it, if any. Owned by the form, which uploads it on save. */
  file: File | null
  /** Called with an image that was picked and passed the checks, or null when the pick was taken back. */
  onPick: (file: File | null) => void
  /** Called when the thumbnail the post already has was taken off it. */
  onRemove: () => void
}

/** Picks the thumbnail of a post, with a preview. The image itself is left for the form to upload. */
export default function ThumbnailField({ savedUrl, file, onPick, onRemove }: ThumbnailFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileUrl, setFileUrl] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  // A local address for the picked file, for as long as it is the pick. A layout effect, so the
  // preview is in place before the browser paints and the box never shows empty in between.
  useLayoutEffect(() => {
    if (!file) {
      // However the pick went away, the input should stop showing its name
      if (inputRef.current) inputRef.current.value = ''
      return
    }
    const url = URL.createObjectURL(file)
    setFileUrl(url)
    return () => {
      URL.revokeObjectURL(url)
      setFileUrl(null)
    }
  }, [file])

  // A pick always stands in for the saved thumbnail, even in the moment before its preview is ready
  const previewUrl = file ? fileUrl : savedUrl

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0]
    if (!picked) return

    const pickedProblem = postImageProblem(picked)
    setProblem(pickedProblem)
    if (pickedProblem) {
      // Keep whatever was there before, rather than showing the name of a file that will not be used
      e.target.value = ''
      return
    }

    onPick(picked)
  }

  // Acts on whichever image is showing; the button says which that is
  function handleRemove() {
    setProblem(null)
    if (file) onPick(null)
    else onRemove()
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
        {(file || savedUrl) && <Button onClick={handleRemove}>{file ? 'Undo pick' : 'Remove thumbnail'}</Button>}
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
