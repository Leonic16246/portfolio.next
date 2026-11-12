import Card from '@/components/card/card'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import PostContent from '@/components/blog/post-content'
import PostHeader from '@/components/blog/post-header'
import { postImageUrl } from '@/lib/post-images'

export const dynamic = 'force-dynamic'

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

  const { data: post, error } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .single()

  if (error || !post) {
    console.error('Post not found:', slug, error)
    notFound()
  }

  return (
    <div className="flex flex-col gap-8 content-width">
      <PostHeader
        title={post.title}
        excerpt={post.excerpt}
        date={post.created_at}
        thumbnailUrl={post.thumbnail_path ? postImageUrl(post.thumbnail_path) : null}
      />

      <Card>
        <PostContent content={post.content} />
      </Card>
    </div>
  )
}
