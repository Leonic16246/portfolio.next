import { getPayloadClient } from '@/lib/payload/client'
import { PC_SEARCH_FIELDS, parsePCId, toContainsTerm, toPCItem, type PCDoc, type PCItem } from '@/lib/payload/pc-docs'

export type { PCItem }

/**
 * Every build, or those with the search text in their name, CPU, GPU or note. Null when the data
 * could not be loaded, which the page shows as unavailable rather than as no builds.
 */
export async function getPCList(search?: string): Promise<PCItem[] | null> {
  const target = search ? `list (search: ${search})` : 'list'
  try {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'pc',
      where: search ? { or: PC_SEARCH_FIELDS.map((field) => ({ [field]: { contains: toContainsTerm(search) } })) } : undefined,
      sort: 'pcId',
      depth: 0,
      pagination: false,
      overrideAccess: false,
    })
    // Payload's types are not generated for this project, so the docs are narrowed by hand
    return (docs as unknown as PCDoc[]).flatMap((doc) => toPCItem(doc) ?? [])
  } catch (error) {
    console.error(`[pc] ${target}:`, error)
    return null
  }
}

/** One build, or null when there is none with that number or it could not be loaded. */
export async function getPCItem(id: string): Promise<PCItem | null> {
  // A number that is not one is a normal outcome, as is one with no build, so neither is logged
  const pcId = parsePCId(id)
  if (pcId === null) return null

  try {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'pc',
      where: { pcId: { equals: pcId } },
      limit: 1,
      depth: 0,
      pagination: false,
      overrideAccess: false,
    })
    const doc = docs[0] as unknown as PCDoc | undefined
    return doc ? toPCItem(doc) : null
  } catch (error) {
    console.error(`[pc] item ${id}:`, error)
    return null
  }
}
