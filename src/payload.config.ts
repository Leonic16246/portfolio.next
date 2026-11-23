import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { Users } from '@/payload/collections/users'
import { Media } from '@/payload/collections/media'
import { Posts } from '@/payload/collections/posts'
import { PC } from '@/payload/collections/pc'
import { Projects } from '@/payload/collections/projects'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// Media goes to Supabase Storage's S3 endpoint when it is configured, and to local disk otherwise
const s3 = process.env.S3_BUCKET
  ? [
      s3Storage({
        // Kept under payload/media/ so the bucket can hold other things later
        collections: { media: { prefix: 'payload/media' } },
        bucket: process.env.S3_BUCKET,
        config: {
          endpoint: process.env.S3_ENDPOINT,
          region: process.env.S3_REGION,
          forcePathStyle: true,
          credentials: {
            accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
            secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
          },
        },
      }),
    ]
  : []

export default buildConfig({
  // The admin is at Payload's default, /admin. The API is under /payload-api so it stays clear of the site's /api routes
  routes: { api: '/payload-api' },
  admin: {
    user: Users.slug,
    components: {
      graphics: {
        Logo: '/src/payload/components/logo',
        Icon: '/src/payload/components/logo',
      },
    },
    meta: {
      titleSuffix: '- Leon Lee CMS',
      icons: [{ rel: 'icon', url: '/images/CherryTreeGlyph.png' }],
    },
  },
  collections: [Users, Media, Posts, PC, Projects],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET ?? '',
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI },
    // Its own schema, so Payload never touches the site's public tables
    schemaName: 'payload',
  }),
  plugins: s3,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
})
