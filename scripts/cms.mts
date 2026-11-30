/**
 * Payload tasks for this project, run against the database in DATABASE_URI. Payload's own CLI crashes
 * loading this project (undici throws "Illegal constructor"), so these call its API from a bundle instead:
 *
 *   npm run cms -- migrate                 apply the migrations the database has not had yet
 *   npm run cms -- migrate:create <name>   write a migration for the schema changes since the last one
 *   npm run cms -- create-admin <email>    add a CMS admin, with the password in CMS_ADMIN_PASSWORD
 */
import nextEnv from '@next/env'
import { getPayload } from 'payload'

nextEnv.loadEnvConfig(process.cwd())

const USAGE = 'Usage: npm run cms -- migrate | migrate:create <name> | create-admin <email>'

async function main() {
  const [command, arg] = process.argv.slice(2)
  const { default: config } = await import('../src/payload.config')
  const payload = await getPayload({ config })

  switch (command) {
    case 'migrate': {
      const { migrations } = await import('../src/migrations')
      await payload.db.migrate({ migrations })
      return
    }
    case 'migrate:create':
      if (!arg) throw new Error(`Name the migration. ${USAGE}`)
      await payload.db.createMigration({ migrationName: arg, payload })
      return
    case 'create-admin': {
      const password = process.env.CMS_ADMIN_PASSWORD
      if (!arg || !password) throw new Error(`Give an email and set CMS_ADMIN_PASSWORD. ${USAGE}`)
      const user = await payload.create({ collection: 'users', data: { email: arg, password } })
      console.log(`Created CMS admin ${user.id} (${arg})`)
      return
    }
    default:
      throw new Error(USAGE)
  }
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  },
)
