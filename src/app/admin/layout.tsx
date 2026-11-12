import { createClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/auth/is-admin'
import { notFound } from 'next/navigation'
import AdminNav from '@/components/admin/adminnav'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  // Check if user is authenticated
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    notFound()
  }

  // Check if user is admin
  if (!(await isAdmin(supabase))) {
    notFound()
  }

  return (
    <div className="content-width flex flex-col gap-8">
      <AdminNav email={user.email} />
      {children}
    </div>
  )
}
