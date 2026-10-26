import { createClient } from '@/lib/supabase/server'
import Card from '@/components/card/card'
import Button from '@/components/button/button'

export default async function AdminDashboard() {
  const supabase = await createClient()

  const { count: totalPosts } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true })

  const { count: publishedPosts } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true })
    .eq('published', true)

  const { count: draftPosts } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true })
    .eq('published', false)

  const stats = [
    { label: 'Total Posts', value: totalPosts ?? 0 },
    { label: 'Published', value: publishedPosts ?? 0 },
    { label: 'Drafts', value: draftPosts ?? 0 },
  ]

  return (
    <>
      <Card>
        <h1 className="text-4xl md:text-6xl font-bold text-white/90">
          Dashboard
        </h1>
        <div className="mt-8">
          <Button href="/admin/blog/new">
            Create New Post
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map(({ label, value }) => (
          <Card key={label}>
            <p className="font-geist-mono text-sm uppercase text-white/70">
              {label}
            </p>
            <p className="mt-4 text-4xl md:text-6xl font-bold text-white/90">
              {value}
            </p>
          </Card>
        ))}
      </div>
    </>
  )
}
