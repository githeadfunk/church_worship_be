npm run dev

npx wrangler dev

<!-- clean drizzle history -->
rm -rf .wrangler/state/v3/d1
rm -rf ./drizzle
npx drizzle-kit generate

npx wrangler d1 execute church-worship --remote --command "SELECT name FROM sqlite_master WHERE type='table';"

npx wrangler d1 execute church-worship --remote --command "select name from worship_member;"

npx wrangler d1 execute church-worship --remote --yes --file=./drop-tables.sql && \
npx wrangler d1 migrations apply church-worship --remote --y && \
npx wrangler d1 execute church-worship --remote --yes --file=./seed.sql && \
npx wrangler d1 execute church-worship --local --yes --file=./drop-tables.sql && \
npx wrangler d1 migrations apply church-worship --local --y && \
npx wrangler d1 execute church-worship --local --yes --file=./seed.sql

<!-- deploy to cloudflare -->
npx wrangler deploy

### Generating new migrations (after schema changes)

Edit `src/schema.ts`, then generate a SQL migration diff:

```powershell
$env:CLOUDFLARE_ACCOUNT_ID="your-account-id"
$env:D1_DATABASE_ID="your-database-id"
npx drizzle-kit generate
```

Then apply the new file under `drizzle/migrations/` as shown in Step 5.

## Step 6 — Type-check and run locally

```powershell
# Type-check
npx tsc --noEmit

# Start the local Worker (reads .dev.vars)
npx wrangler dev
```

The Worker starts on `http://localhost:5174` by default (wrangler dev port).

## Step 7 — Deploy

```powershell
# Deploy to production
npx wrangler deploy

# Apply migrations to the remote production database
npx wrangler d1 migrations apply church-worship-db --remote
```

## API reference

All mutation routes require `Authorization: Bearer <Auth0 access token>`.

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | No | Health check |
| GET | `/api/worship?month=N&year=YYYY` | Yes | List all worship services (optional `month` filter 1-12 and/or `year` filter) |
| POST | `/api/worship` | Yes | Create a worship service (`name`, `worship_date`) |
| GET | `/api/worship/:id` | Yes | Get a worship service by ID |
| PUT | `/api/worship/:id` | Yes | Update a worship service |
| DELETE | `/api/worship/:id` | Yes | Delete a worship service |
| GET | `/api/worship-member` | Yes | List members. Query params: `name`, `role_name` (partial match) |
| POST | `/api/worship-member` | Yes | Create a member (`name`; `role_id` optional) |
| GET | `/api/worship-team` | Yes | List worship teams |
| POST | `/api/worship-team` | Yes | Create a worship team (`name`) |
| GET | `/api/worship-team/:id` | Yes | Get a worship team by ID |
| PUT | `/api/worship-team/:id` | Yes | Update a worship team |
| DELETE | `/api/worship-team/:id` | Yes | Delete a worship team |
| GET | `/api/worship-team-member` | Yes | List worship team members. Query params: `team_id`, `member_name`, `role_name` (partial match) |
| POST | `/api/worship-team-member` | Yes | Create a worship team member (`worship_team_id`, `member_id`, optional `role_id`) |
| GET | `/api/worship-team-member/:id` | Yes | Get a worship team member by ID |
| PUT | `/api/worship-team-member/:id` | Yes | Update a worship team member |
| DELETE | `/api/worship-team-member/:id` | Yes | Delete a worship team member |
| POST | `/api/upload` | Yes | Upload a file to R2 (multipart `file`) |

### Example calls (from your React frontend)

```ts
const token = await getAccessTokenSilently({ audience: AUTH0_AUDIENCE });

// List all worship services
const res = await fetch('http://localhost:5174/api/worship', {
  headers: { Authorization: `Bearer ${token}` },
});
const data = await res.json();

// List worship services for December (month 12)
const decRes = await fetch('http://localhost:5174/api/worship?month=12', {
  headers: { Authorization: `Bearer ${token}` },
});
const decData = await decRes.json();

// List worship services for December 2024
const dec2024Res = await fetch('http://localhost:5174/api/worship?month=12&year=2024', {
  headers: { Authorization: `Bearer ${token}` },
});
const dec2024Data = await dec2024Res.json();

// List worship services for 2024 (all months)
const year2024Res = await fetch('http://localhost:5174/api/worship?year=2024', {
  headers: { Authorization: `Bearer ${token}` },
});
const year2024Data = await year2024Res.json();

// Create worship service
await fetch('http://localhost:5174/api/worship', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ name: 'Sunday Service', worship_date: '2024-12-22' }),
});

// Get worship service
const worshipRes = await fetch('http://localhost:5174/api/worship/1', {
  headers: { Authorization: `Bearer ${token}` },
});
const worshipData = await worshipRes.json();

// Upload file
const formData = new FormData();
formData.append('file', file);
await fetch('http://localhost:5174/api/upload', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: formData,
});
```

### CORS

`src/index.ts` configures CORS for `http://localhost:5173` (Vite default) plus an
optional production domain. Uncomment and edit the second origin in `ALLOWED_ORIGINS`
before deploying:

```ts
const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'https://your-production-domain.vercel.app',
];
```

## Security notes

- JWTs are verified against Auth0's JWKS endpoint
  (`https://<domain>/.well-known/jwks.json`) using the `jose` library. Signature,
  expiry, issuer, and audience are all validated.
- R2 object keys are namespaced per user (`uploads/<userId>/<uuid>-<name>`) so users
  cannot list or overwrite each other's files.
- `.dev.vars` is gitignored; configure production variables via the Cloudflare dashboard
  or `wrangler secret put`.
