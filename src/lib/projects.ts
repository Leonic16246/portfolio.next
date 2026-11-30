import type { Where } from 'payload'
import { getPayloadClient } from '@/lib/payload/client'
import { toProject, type Project, type ProjectDoc } from '@/lib/payload/project-docs'

export type { Project }

/** The projects matching `where`, in the order set in the CMS. Throws when they cannot be loaded. */
async function findProjects(where?: Where): Promise<Project[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'projects',
    where,
    sort: '_order',
    // Depth 1 fills in the image's media doc, which is where its address is
    depth: 1,
    pagination: false,
    overrideAccess: false,
  })
  // Payload's types are not generated for this project, so the docs are narrowed by hand
  return (docs as unknown as ProjectDoc[]).map(toProject)
}

/** Every project, for the projects page. */
export function getProjects(): Promise<Project[]> {
  return findProjects()
}

/** The projects marked as featured in the CMS, for the home page. */
export function getFeaturedProjects(): Promise<Project[]> {
  return findProjects({ featured: { equals: true } })
}
