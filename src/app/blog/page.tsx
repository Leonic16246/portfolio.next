import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Card from '@/components/card/card'
import PostDate from '@/components/post-date/post-date'

export const dynamic = 'force-dynamic'

export default async function BlogPage() {
  const supabase = await createClient()

  const { data: posts, error } = await supabase
    .from('posts')
    .select('id, title, slug, excerpt, created_at, author_id')
    .eq('published', true)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching posts:', error)
  }

  const count = posts?.length ?? 0

  return (
    <div className="min-h-screen py-8">

      <div className="flex flex-col items-center gap-8 content-width">

        {/* Posts */}
        {error ? (
          <Card>
            <p className="font-geist-mono text-sm uppercase text-white/50">
              Error loading posts
            </p>
          </Card>
        ) : count > 0 ? (
          posts!.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="block w-full group">
              <Card>
                <div className="flex flex-col gap-3">
                  <PostDate
                    date={post.created_at}
                    format="short"
                    className="font-geist-mono text-sm uppercase text-white/60"
                  />
                  <h2 className="text-2xl md:text-3xl font-semibold text-white/90 group-hover:text-white transition-colors">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="max-w-2xl text-base md:text-lg text-white/70">{post.excerpt}</p>
                  )}
                </div>
              </Card>
            </Link>
          ))
        ) : (
          <Card>
            <p className="font-geist-mono text-sm uppercase text-white/50">
              No posts yet
            </p>
          </Card>
        )}

      </div>
    </div>
  )
}
