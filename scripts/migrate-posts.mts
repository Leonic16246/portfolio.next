/**
 * One-off: copies the blog posts and their thumbnails from the Supabase `public.posts` table
 * into Payload. Safe to rerun: a post whose slug already exists in Payload is skipped.
 *
 *   npx tsx scripts/migrate-posts.mts            # copy
 *   npx tsx scripts/migrate-posts.mts --dry-run  # only report what would be copied
 *
 * Reads the old table straight from Postgres through DATABASE_URI, the same database Payload uses.
 */
import nextEnv from '@next/env'
import { Pool } from 'pg'
import { getPayload } from 'payload'

// Loaded before the app's modules, which read the environment when they are imported
nextEnv.loadEnvConfig(process.cwd())

type OldPost = {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string | null
  published: boolean
  thumbnail_path: string | null
  created_at: Date
}

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
}

const dryRun = process.argv.includes('--dry-run')

async function downloadThumbnail(path: string, url: string) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`GET ${path} returned ${response.status}`)
  const data = Buffer.from(await response.arrayBuffer())
  const extension = path.split('.').pop() ?? ''
  const mimetype = MIME_BY_EXTENSION[extension] ?? response.headers.get('content-type') ?? 'application/octet-stream'
  return { data, mimetype, name: path.split('/').pop() ?? path, size: data.length }
}

async function main() {
  const { default: config } = await import('../src/payload.config')
  const { postImageUrl } = await import('../src/lib/post-images')
  const pool = new Pool({ connectionString: process.env.DATABASE_URI })
  const { rows } = await pool.query<OldPost>(
    `select id, title, slug, content, excerpt, published, thumbnail_path, created_at
       from public.posts order by created_at asc`,
  )
  await pool.end()
  console.log(`${rows.length} posts in public.posts${dryRun ? ' (dry run)' : ''}`)

  const payload = await getPayload({ config })
  let copied = 0
  let skipped = 0
  let failed = 0

  for (const post of rows) {
    const label = `${post.slug} (${post.published ? 'published' : 'draft'}${post.thumbnail_path ? ', thumbnail' : ''})`
    try {
      const existing = await payload.find({
        collection: 'posts',
        where: { slug: { equals: post.slug } },
        limit: 1,
        overrideAccess: true,
        pagination: false,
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

      let thumbnail: number | string | undefined
      if (post.thumbnail_path) {
        const media = await payload.create({
          collection: 'media',
          data: { alt: post.title },
          file: await downloadThumbnail(post.thumbnail_path, postImageUrl(post.thumbnail_path)),
          overrideAccess: true,
        })
        thumbnail = media.id
      }

      const created = await payload.create({
        collection: 'posts',
        data: {
          title: post.title,
          slug: post.slug,
          content: post.content,
          excerpt: post.excerpt ?? undefined,
          published: post.published,
          thumbnail,
          // Keeps the date the post was written, so the blog's month grouping does not move
          createdAt: post.created_at.toISOString(),
        },
        overrideAccess: true,
      })

      if (new Date(created.createdAt).getTime() !== post.created_at.getTime()) {
        console.warn(`warn  ${label}: createdAt came out as ${created.createdAt}, expected ${post.created_at.toISOString()}`)
      }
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
