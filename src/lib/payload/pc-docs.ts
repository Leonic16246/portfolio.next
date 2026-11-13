/** A PC build as the site shows it. */
export type PCItem = {
  pcId: number
  name: string
  cpu: string
  gpu: string
  note: string
}

/** A build as Payload returns it from the pc collection, narrowed to the fields the site reads. */
export type PCDoc = {
  pcId?: number | null
  name: string
  cpu?: string | null
  gpu?: string | null
  note?: string | null
}

/** The fields a search looks through. */
export const PC_SEARCH_FIELDS = ['name', 'cpu', 'gpu', 'note'] as const

/** A build with no number has no address to link to, so it has no item either. */
export function toPCItem(doc: PCDoc): PCItem | null {
  if (typeof doc.pcId !== 'number') return null
  return { pcId: doc.pcId, name: doc.name, cpu: doc.cpu ?? '', gpu: doc.gpu ?? '', note: doc.note ?? '' }
}

/** The number in a build's address, or null when the address holds anything else. */
export function parsePCId(id: string): number | null {
  return /^\d+$/.test(id) ? Number(id) : null
}
