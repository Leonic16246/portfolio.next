/** A project as the projects page shows it. */
export type Project = {
  title: string
  /** The address of its image, or null when it has none. */
  imgsrc: string | null
  desc: string
  skills: string[]
  /** Where its source or live site is, or an empty string when there is no link. */
  source: string
}

/** A project as Payload returns it from the projects collection, narrowed to the fields the site reads. */
export type ProjectDoc = {
  title: string
  description: string
  skills?: string[] | null
  source?: string | null
  /** The media doc when populated, or its bare id when the doc could not be found. */
  image?: { url?: string | null } | number | string | null
}

export function toProject(doc: ProjectDoc): Project {
  const image = doc.image
  return {
    title: doc.title,
    imgsrc: typeof image === 'object' && image?.url ? image.url : null,
    desc: doc.description,
    skills: doc.skills ?? [],
    source: doc.source ?? '',
  }
}
