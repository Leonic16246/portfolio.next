import Card from '@/components/card/card'
import { getPublishedPost } from '@/lib/payload/posts'
import { notFound } from 'next/navigation'
import PostContent from '@/components/blog/post-content'
import PostHeader from '@/components/blog/post-header'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const post = await getPublishedPost(slug)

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
  const post = await getPublishedPost(slug)

  if (!post) {
    console.error('Post not found:', slug)
    notFound()
  }

  return (
    <div className="flex flex-col gap-8 content-width">
      <PostHeader
        title={post.title}
        excerpt={post.excerpt}
        date={post.created_at}
        thumbnailUrl={post.thumbnailUrl}
      />

      <Card>
        <PostContent content={post.content} />
      </Card>
    </div>
  )
}
