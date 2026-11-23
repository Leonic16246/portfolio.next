/**
 * One-off: copies the projects shown on /projects from MongoDB into Payload, in their order, and
 * uploads each one's image from public/ into the media collection. Safe to rerun: a project whose
 * title is already in Payload is skipped.
 *
 * Plain `payload run` and `tsx` do not start on Node 26, so bundle it first:
 *
 *   npx esbuild scripts/migrate-projects.mts --bundle --platform=node --format=esm --packages=external \
 *     --tsconfig=tsconfig.json --outfile=node_modules/.cache/migrate-projects.mjs
 *   node node_modules/.cache/migrate-projects.mjs [--dry-run]
 */
import fs from 'node:fs'
import path from 'node:path'
import nextEnv from '@next/env'
import { MongoClient } from 'mongodb'
import { getPayload } from 'payload'

nextEnv.loadEnvConfig(process.cwd())

type OldProject = { title: string; imgsrc?: string; desc: string; skills?: string[]; source?: string }

const MIME_BY_EXTENSION: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
}

const dryRun = process.argv.includes('--dry-run')

async function readProjects(): Promise<OldProject[]> {
  const client = new MongoClient(process.env.MONGODB_URI ?? '', { serverSelectionTimeoutMS: 15000 })
  try {
    await client.connect()
    const doc = await client.db('PortfolioDB').collection('Projects').findOne({}, { projection: { _id: 0, project: 1 } })
    return (doc?.project ?? []) as OldProject[]
  } finally {
    await client.close()
  }
}

/** The image file under public/, or null when the project has none or the file is missing. */
function readImage(imgsrc?: string) {
  if (!imgsrc) return null
  const file = path.join(process.cwd(), 'public', imgsrc)
  const mimetype = MIME_BY_EXTENSION[path.extname(file).slice(1).toLowerCase()]
  if (!mimetype || !fs.existsSync(file)) return null
  const data = fs.readFileSync(file)
  return { data, mimetype, name: path.basename(file), size: data.length }
}

async function main() {
  const { default: config } = await import('../src/payload.config')

  const projects = await readProjects()
  console.log(`${projects.length} projects in MongoDB${dryRun ? ' (dry run)' : ''}`)

  const payload = await getPayload({ config })
  let copied = 0
  let skipped = 0
  let failed = 0

  // One at a time and in order: Payload gives each new project the next place in the list
  for (const project of projects) {
    const image = readImage(project.imgsrc)
    const label = `${project.title} (${image ? `image ${image.name}` : project.imgsrc ? `image ${project.imgsrc} NOT FOUND` : 'no image'})`
    try {
      const existing = await payload.find({
        collection: 'projects',
        where: { title: { equals: project.title } },
        limit: 1,
        depth: 0,
        pagination: false,
        overrideAccess: true,
      })
      if (existing.docs.length) {
        console.log(`skip  ${label}: already in Payload`)
        skipped++
        continue
      }
      if (dryRun) {
        console.log(`would copy ${label}`)
        continue
      }

      let imageId: number | string | undefined
      if (image) {
        const media = await payload.create({ collection: 'media', data: { alt: project.title }, file: image, overrideAccess: true })
        imageId = media.id
      }

      await payload.create({
        collection: 'projects',
        data: {
          title: project.title,
          image: imageId,
          description: project.desc,
          skills: project.skills ?? [],
          source: project.source || undefined,
        },
        overrideAccess: true,
      })
      console.log(`copy  ${label}`)
      copied++
    } catch (error) {
      console.error(`FAIL  ${label}:`, error instanceof Error ? error.message : error)
      failed++
    }
  }

  console.log(`done: ${copied} copied, ${skipped} skipped, ${failed} failed`)
  process.exit(failed ? 1 : 0)
}

main()
