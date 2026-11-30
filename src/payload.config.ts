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
import { migrations } from '@/migrations'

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
    pool: {
      connectionString: process.env.DATABASE_URI,
      // Supabase's certificates chain to its own root CA, which Node does not trust, so production passes
      // that CA here to connect over verified TLS. A local database leaves it unset. Accepts the PEM with
      // real line breaks or with \n, for hosts whose environment variables are single-line.
      ssl: process.env.DATABASE_CA_CERT ? { ca: process.env.DATABASE_CA_CERT.replace(/\\n/g, '\n') } : undefined,
    },
    // Its own schema, so Payload never touches the site's public tables
    schemaName: 'payload',
    // Schema changes go through migrations (npm run cms -- migrate:create, then migrate), never Payload's
    // dev push, which would alter whatever database DATABASE_URI points at, production included
    push: false,
    // In production, migrations the database has not had yet run when the app starts
    prodMigrations: migrations,
  }),
  // Vercel turns away request bodies over 4.5MB, so uploads stop below that with a clear message
  upload: { limits: { fileSize: 4 * 1024 * 1024 } },
  plugins: s3,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
})
