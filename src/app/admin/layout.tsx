import { createClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/auth/is-admin'
import { redirect } from 'next/navigation'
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
    redirect('/login')
  }

  // Check if user is admin
  if (!(await isAdmin(supabase))) {
    redirect('/')
  }

  return (
    <div className="min-h-screen">

      <AdminNav email={user.email} />

      {/* Main content - pages compose Cards straight into this column.
          A div, not <main>: the root layout already wraps every page in <main>. */}
      <div className="py-8">
        <div className="content-width flex flex-col gap-8">
          {children}
        </div>
      </div>
    </div>
  )
}
