'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import MarkdownEditor from '@/components/admin/blog/markdown-editor'
import ThumbnailField from '@/components/admin/blog/thumbnail-field'
import Button from '@/components/button/button'
import { postImageUrl, removePostImage, uploadPostImage } from '@/lib/post-images'

interface PostFormProps {
  /** Who is using the form. Becomes the author of a new post. */
  userId: string
  post?: {
    id: string
    title: string
    slug: string
    content: string
    excerpt: string
    published: boolean
    thumbnail_path: string | null
  }
}

export default function PostForm({ userId, post }: PostFormProps) {
  const router = useRouter()
  const supabase = createClient()
  
  const [title, setTitle] = useState(post?.title || '')
  const [slug, setSlug] = useState(post?.slug || '')
  const [content, setContent] = useState(post?.content || '')
  const [excerpt, setExcerpt] = useState(post?.excerpt || '')
  const [published, setPublished] = useState(post?.published || false)
  // The thumbnail the post has saved, until it is removed here
  const [thumbnailPath, setThumbnailPath] = useState(post?.thumbnail_path ?? null)
  // A newly picked thumbnail. Only uploaded on save, so cancelling the form leaves nothing behind.
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '')
  }

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value
    setTitle(newTitle)
    if (!post) {
      setSlug(generateSlug(newTitle))
    }
  }

  // Clears out an image no post points at. A failure only leaves a stray file, so it never stops a save.
  const discardImage = async (path: string) => {
    try {
      await removePostImage(supabase, path)
    } catch (removeError) {
      console.error('Error removing post image:', removeError)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // The editor is not a form control, so the browser cannot check it the way it does the other required fields.
    if (!content.trim()) {
      alert('Content is required')
      return
    }

    setLoading(true)

    let uploadedPath: string | null = null
    if (thumbnailFile) {
      try {
        uploadedPath = await uploadPostImage(supabase, thumbnailFile)
      } catch (uploadError) {
        alert('Error uploading thumbnail: ' + (uploadError instanceof Error ? uploadError.message : String(uploadError)))
        setLoading(false)
        return
      }
    }

    const postData = {
      title,
      slug,
      content,
      excerpt,
      published,
      thumbnail_path: uploadedPath ?? thumbnailPath,
    }

    let error: { message: string } | null

    if (post) {
      // Asking for the row back shows whether anything was updated: a post the database's access
      // rules keep this user from changing is skipped without an error.
      const result = await supabase
        .from('posts')
        .update(postData)
        .eq('id', post.id)
        .select('id')
      error = result.error
      if (!error && !result.data?.length) {
        error = { message: 'The post was not updated. Your account may not have permission to edit it.' }
      }
    } else {
      const result = await supabase
        .from('posts')
        // Only a new post gets an author: an edit leaves the post with whoever wrote it
        .insert([{ ...postData, author_id: userId }])
      error = result.error
    }

    if (error) {
      if (uploadedPath) await discardImage(uploadedPath)
      alert('Error saving post: ' + error.message)
      setLoading(false)
      return
    }

    // The post no longer points at the thumbnail it had before this save
    if (post?.thumbnail_path && post.thumbnail_path !== postData.thumbnail_path) {
      await discardImage(post.thumbnail_path)
    }

    router.push('/admin/blog')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">

      <div className="space-y-6">
        <div>
          <label htmlFor="title" className="block font-geist-mono text-sm uppercase text-white/70">
            Title
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={handleTitleChange}
            required
            className="mt-2 block w-full rounded-lg border border-white/10 bg-black/40 px-4 py-3 text-white/90 placeholder-white/40 transition focus:border-white/25"
          />
        </div>

        <div>
          <label htmlFor="slug" className="block font-geist-mono text-sm uppercase text-white/70">
            Slug
          </label>
          <div className="mt-2 flex">
            <span className="inline-flex items-center rounded-l-lg border border-r-0 border-white/10 bg-white/5 px-4 font-geist-mono text-sm text-white/50">
              /blog/
            </span>
            <input
              type="text"
              id="slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
              className="block w-full min-w-0 flex-1 rounded-r-lg border border-white/10 bg-black/40 px-4 py-3 font-geist-mono text-white/90 placeholder-white/40 transition focus:border-white/25"
            />
          </div>
        </div>

        <div>
          <label htmlFor="excerpt" className="block font-geist-mono text-sm uppercase text-white/70">
            Excerpt
          </label>
          <textarea
            id="excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={2}
            className="mt-2 block w-full rounded-lg border border-white/10 bg-black/40 px-4 py-3 text-white/90 placeholder-white/40 transition focus:border-white/25"
            placeholder="A brief summary of your post"
          />
        </div>

        <ThumbnailField
          savedUrl={thumbnailPath ? postImageUrl(thumbnailPath) : null}
          onPick={setThumbnailFile}
          onRemove={() => {
            setThumbnailFile(null)
            setThumbnailPath(null)
          }}
        />

        <div>
          <div className="flex items-center justify-between gap-4">
            <span id="content-label" className="block font-geist-mono text-sm uppercase text-white/70">
              Content
            </span>
            <span className="font-geist-mono text-sm uppercase text-white/40">
              Markdown supported
            </span>
          </div>
          <div className="mt-2">
            <MarkdownEditor
              value={content}
              onChange={setContent}
              labelledBy="content-label"
              placeholder="Write your post content here..."
            />
          </div>
        </div>

        <div className="flex items-start gap-3">
          <input
            id="published"
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-white/90"
          />
          <div>
            <label htmlFor="published" className="font-geist-mono text-sm uppercase text-white/70">
              Published
            </label>
            <p className="mt-1 text-white/50">Make this post public</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-4">
        <Button onClick={() => router.back()}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={loading}
        >
          {loading ? 'Saving...' : post ? 'Update Post' : 'Create Post'}
        </Button>
      </div>
    </form>
  )
}
