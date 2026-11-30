/**
 * One-off: copies the PC builds from the Supabase `public.pc` table into Payload, keeping each
 * build's number so its /pc/<number> address does not change. Safe to rerun: a build whose number
 * is already in Payload is skipped. The owner (user_id) and date columns are not copied: Payload has no owner, and no row had a date.
 *
 * Plain `payload run` and `tsx` do not start on Node 26, so bundle it first:
 *
 *   npx esbuild scripts/migrate-pc.mts --bundle --platform=node --format=esm --packages=external \
 *     --tsconfig=tsconfig.json --outfile=node_modules/.cache/migrate-pc.mjs
 *   node node_modules/.cache/migrate-pc.mjs [--dry-run]
 */
import nextEnv from '@next/env'
import pg from 'pg'
import { getPayload } from 'payload'

nextEnv.loadEnvConfig(process.cwd())

type OldPC = { pc_id: string; name: string | null; cpu: string | null; gpu: string | null; note: string | null }

const dryRun = process.argv.includes('--dry-run')

async function main() {
  const { default: config } = await import('../src/payload.config')

  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URI })
  const { rows } = await pool.query<OldPC>(
    `select pc_id, name, cpu, gpu, note from public.pc order by pc_id asc`,
  )
  await pool.end()
  console.log(`${rows.length} builds in public.pc${dryRun ? ' (dry run)' : ''}`)

  const payload = await getPayload({ config })
  let copied = 0
  let skipped = 0
  let failed = 0

  for (const row of rows) {
    const pcId = Number(row.pc_id)
    const label = `#${pcId} ${row.name ?? '(no name)'}`
    try {
      const existing = await payload.find({
        collection: 'pc',
        where: { pcId: { equals: pcId } },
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
      await payload.create({
        collection: 'pc',
        data: {
          pcId,
          // The name is required in Payload, and a few old rows may lack one
          name: row.name?.trim() || `PC ${pcId}`,
          cpu: row.cpu ?? undefined,
          gpu: row.gpu ?? undefined,
          note: row.note ?? undefined,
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
