import { getPostCounts } from '@/lib/payload/posts'
import Card from '@/components/card/card'

export default async function AdminDashboard() {
  const { total, published, drafts } = await getPostCounts()

  const stats = [
    { label: 'Total Posts', value: total },
    { label: 'Published', value: published },
    { label: 'Drafts', value: drafts },
  ]

  return (
    <>
      <Card>
        <h1 className="text-4xl md:text-6xl font-bold text-white/90">
          Dashboard
        </h1>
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
