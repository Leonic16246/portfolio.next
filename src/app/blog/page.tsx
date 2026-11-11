import { createClient } from '@/lib/supabase/server'
import Card from '@/components/card/card'
import PostFeature from '@/components/blog/post-feature'
import PostTile from '@/components/blog/post-tile'
import PostTimeline from '@/components/blog/post-timeline'
import { groupPostsByMonth, type PostSummary } from '@/lib/blog'

export const dynamic = 'force-dynamic'

function Notice({ children }: { children: string }) {
  return (
    <Card>
      <p className="font-geist-mono text-sm uppercase text-white/50">{children}</p>
    </Card>
  )
}

export default async function BlogPage() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('posts')
    .select('id, title, slug, excerpt, created_at')
    .eq('published', true)
    .order('created_at', { ascending: false })
    .overrideTypes<PostSummary[], { merge: false }>()

  if (error) {
    console.error('Error fetching posts:', error)
  }

  const posts = data ?? []
  const [lead, ...olderPosts] = posts

  return (
    <div className="min-h-screen py-8">

      <div className="flex flex-col gap-4 content-width">
        <h1 className="sr-only">Blog</h1>

        {error ? (
          <Notice>Error loading posts</Notice>
        ) : !lead ? (
          <Notice>No posts yet</Notice>
        ) : (
          <>
            {/* The newest post as the headline */}
            <PostFeature post={lead} />

            {/* Everything older as a grid of tiles, with a timeline of all posts beside it on wide screens.
                1069px is where .content-width reaches its full 980px. */}
            {olderPosts.length > 0 && (
              <div className="grid items-start gap-4 min-[1069px]:grid-cols-[14rem_minmax(0,1fr)]">
                {/* Repeats the tiles in compact form, so it is left out where there is no room beside them */}
                <div className="hidden min-[1069px]:block">
                  <PostTimeline title="All posts" months={groupPostsByMonth(posts)} />
                </div>
                <section aria-label="Older posts">
                  <ul className="grid gap-4 md:grid-cols-2 min-[1069px]:grid-cols-3">
                    {olderPosts.map((post) => (
                      <li key={post.id}>
                        <PostTile post={post} />
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  )
}
