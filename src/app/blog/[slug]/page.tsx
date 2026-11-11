import Card from '@/components/card/card'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import PostContent from '@/components/blog/post-content'
import PostHeader from '@/components/blog/post-header'
import PostTimeline from '@/components/blog/post-timeline'
import { groupPostsByMonth, readingMinutes, type PostSummary } from '@/lib/blog'

export const dynamic = 'force-dynamic'

// How many other posts are listed beside the one being read
const SIDEBAR_POST_COUNT = 8

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: post } = await supabase
    .from('posts')
    .select('title, excerpt')
    .eq('slug', slug)
    .eq('published', true)
    .single()

  if (!post) return { title: 'Post Not Found' }

  const description = post.excerpt || post.title

  // A child's openGraph replaces the root one wholesale, so the image has to be repeated here.
  return {
    title: post.title,
    description,
    openGraph: {
      title: post.title,
      description,
      url: `/blog/${slug}`,
      type: 'article',
      images: ['/images/CherryTreeGlyph.png'],
    },
  }
}

export default async function BlogPost({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  const [{ data: post, error }, { data: otherPosts, error: otherPostsError }] = await Promise.all([
    supabase
      .from('posts')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .single(),
    supabase
      .from('posts')
      .select('id, title, slug, excerpt, created_at')
      .eq('published', true)
      .neq('slug', slug)
      .order('created_at', { ascending: false })
      .limit(SIDEBAR_POST_COUNT)
      .overrideTypes<PostSummary[], { merge: false }>(),
  ])

  if (error || !post) {
    console.error('Post not found:', slug, error)
    notFound()
  }

  // The sidebar is an extra, so the post still renders without it
  if (otherPostsError) {
    console.error('Error fetching other posts:', otherPostsError)
  }
  const months = groupPostsByMonth(otherPosts ?? [])
  const hasSidebar = months.length > 0

  return (
    <div className="min-h-screen py-8">

      <div className="flex flex-col gap-8 content-width">
        <PostHeader
          title={post.title}
          excerpt={post.excerpt}
          date={post.created_at}
          readingMinutes={readingMinutes(post.content)}
        />

        {/* The post, with other posts beside it on wide screens and after it on narrow ones.
            1069px is where .content-width reaches its full 980px. */}
        <div className={`grid items-start gap-8 ${hasSidebar ? 'min-[1069px]:grid-cols-[minmax(0,1fr)_14rem]' : ''}`}>
          <Card>
            <PostContent content={post.content} />
          </Card>

          {hasSidebar && (
            // top-20 clears the sticky site header
            <aside className="min-[1069px]:sticky min-[1069px]:top-20">
              <PostTimeline title="More posts" months={months} />
            </aside>
          )}
        </div>
      </div>
    </div>
  )
}
