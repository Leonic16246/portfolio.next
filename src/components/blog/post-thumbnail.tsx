import Image from 'next/image'

interface PostThumbnailProps {
  src: string
  /** How wide the thumbnail is shown at each breakpoint, so the browser can pick a fitting size. */
  sizes: string
  /** Load it ahead of time. For the one image at the top of a page, which is the first thing seen. */
  preload?: boolean
  className?: string
}

/** A post's thumbnail, cropped to a fixed shape. Decorative: the post's title sits beside it. */
export default function PostThumbnail({ src, sizes, preload = false, className = '' }: PostThumbnailProps) {
  return (
    <div className={`relative aspect-video overflow-hidden rounded border border-white/10 bg-neutral-900 ${className}`}>
      <Image src={src} alt="" fill sizes={sizes} preload={preload} className="object-cover" />
    </div>
  )
}
