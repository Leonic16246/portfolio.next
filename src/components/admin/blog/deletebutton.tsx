'use client'

import { useState, useTransition } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { deletePost } from '@/lib/posts'

export default function DeleteButton({ postId }: { postId: string }) {
  const router = useRouter()
  const supabase = createClient()
  const [deleting, setDeleting] = useState(false)
  // Pending until the refreshed list has arrived, so the row cannot be acted on while it is on its way out
  const [refreshing, startRefresh] = useTransition()
  const busy = deleting || refreshing

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return

    setDeleting(true)
    try {
      const deleted = await deletePost(supabase, postId)
      if (!deleted) {
        alert('The post was not deleted. It may already be gone, or your account may not have permission to delete it.')
      }
      // Also when nothing was deleted: if the post was already gone, this takes it off the list
      startRefresh(() => router.refresh())
    } catch (error) {
      alert('Error deleting post: ' + (error instanceof Error ? error.message : String(error)))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={busy}
      className="font-geist-mono text-sm uppercase text-red-400/80 hover:text-red-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {busy ? 'Deleting...' : 'Delete'}
    </button>
  )
}
