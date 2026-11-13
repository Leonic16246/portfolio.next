'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { RETURN_TO_PARAM, safeReturnTo } from '@/lib/auth/return-to'

export async function login(_prevState: unknown, formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  // Back to the page that sent them here, if it is one of ours
  redirect(safeReturnTo(formData.get(RETURN_TO_PARAM)))
}