import { NextResponse } from 'next/server'
import { getProjects } from '@/lib/projects'

export const dynamic = 'force-dynamic'

// GET /api/projects
export async function GET() {
  try {
    return NextResponse.json({ project: await getProjects() }, { status: 200 })
  } catch (error) {
    console.error('Error fetching projects:', error)
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}
