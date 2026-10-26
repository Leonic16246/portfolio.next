import Card from '@/components/card/card'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import PostContent from '@/components/blog/post-content'
import PostDate from '@/components/post-date/post-date'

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
    <div className="min-h-screen py-8">

      <div className="flex flex-col items-center gap-8 content-width">

        {/* Back link */}
        <div className="w-full">
          <Link
            href="/blog"
            className="font-geist-mono text-sm uppercase text-white/60 hover:text-white/80 transition-colors duration-150"
          >
            ← Back
          </Link>
        </div>

        {/* Header card */}
        <Card>
          <PostDate
            date={post.created_at}
            format="short"
            className="block font-geist-mono text-sm uppercase text-white/60"
          />
          <h1 className="mt-4 text-4xl md:text-5xl font-semibold text-white/90 max-w-3xl">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-6 max-w-2xl text-lg md:text-xl text-white/70">{post.excerpt}</p>
          )}
        </Card>

        {/* Content card */}
        <Card>
          <PostContent content={post.content} />
        </Card>
      </div>
    </div>
  )
}