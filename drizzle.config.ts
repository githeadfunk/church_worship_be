import type { Config } from 'drizzle-kit'

/**
 * Drizzle Kit configuration.
 *
 * Required environment variables when generating migrations:
 *   CLOUDFLARE_ACCOUNT_ID  – your Cloudflare account ID
 *   D1_DATABASE_ID         – the ID of your D1 database (from `wrangler d1 create`)
 *   CLOUDFLARE_API_TOKEN   – a Cloudflare API token with D1:Edit permissions
 *
 * Example:
 *   CLOUDFLARE_ACCOUNT_ID=abc123 D1_DATABASE_ID=def456 CLOUDFLARE_API_TOKEN=xxx npx drizzle-kit generate
 *
 * Generated migration SQL files appear in ./drizzle/migrations and are applied
 * with:  wrangler d1 migrations apply church-worship-db --local | --remote
 */
export default {
  schema: './src/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'd1-http',
  dbCredentials: {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID ?? '',
    databaseId: process.env.D1_DATABASE_ID ?? '',
    token: process.env.CLOUDFLARE_API_TOKEN ?? '',
  },
} satisfies Config
