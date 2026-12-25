/**
 * Entry point for the Cloudflare Workers backend.
 *
 * A single Hono application handles all API routes, CORS, authentication,
 * and error handling.
 *
 * Routes:
 *   GET    /api/health                    → health check
 *   GET    /api/worship                   → list worship services (public)
 *   GET    /api/worship/mySchedule        → get worships the user participates in for a month/year (auth)
 *   POST   /api/worship                   → create a worship service (auth)
 *   GET    /api/worship/:id               → get a worship service (auth)
 *   PUT    /api/worship/:id               → update a worship service (auth)
 *   DELETE /api/worship/:id               → delete a worship service (auth)
 *   GET    /api/worship-team              → list worship teams (auth)
 *   POST   /api/worship-team              → create a worship team (auth)
 *   GET    /api/worship-team/:id          → get a worship team (auth)
 *   PUT    /api/worship-team/:id          → update a worship team (auth)
 *   DELETE /api/worship-team/:id          → delete a worship team (auth)
 *   GET    /api/worship-team-member       → list worship team members (auth)
 *   POST   /api/worship-team-member       → create a worship team member (auth)
 *   GET    /api/worship-team-member/:id   → get a worship team member (auth)
 *   PUT    /api/worship-team-member/:id   → update a worship team member (auth)
 *   DELETE /api/worship-team-member/:id   → delete a worship team member (auth)
 *   GET    /api/worship-participant       → list worship participants (auth)
 *   POST   /api/worship-participant       → create a worship participant (auth)
 *   GET    /api/worship-participant/:id   → get a worship participant (auth)
 *   PUT    /api/worship-participant/:id   → update a worship participant (auth)
 *   DELETE /api/worship-participant/:id   → delete a worship participant (auth)
 *   GET    /api/song                      → list all active songs (auth)
 *   POST   /api/song                      → create a song (auth)
 *   GET    /api/song/:id                  → get a song (auth)
 *   PUT    /api/song/:id                  → update a song (auth)
 *   DELETE /api/song/:id                  → soft-delete a song (auth)
 *   POST   /api/upload                    → upload a file to R2 (auth)
 */
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { worshipRoute } from './routes/worship'
import { worshipRoleRoute } from './routes/worship_role'
import { worshipMemberRoute } from './routes/worship_member'
import { worshipTeamRoute } from './routes/worship_team'
import { worshipTeamMemberRoute } from './routes/worship_team_member'
import { worshipParticipantRoute } from './routes/worship_participant'
import { songRoute } from './routes/song'
import { userRoute } from './routes/user'
import { songUploadFileRoute } from './routes/song_upload_file'
import { uploadRoute } from './routes/upload'
import type { Bindings, Variables } from './types'

// Allowed CORS origins. Add your production domain here.
const ALLOWED_ORIGINS = [
  'http://localhost:5173', // Vite dev server (your React frontend)
  'http://localhost:5174', // Alternative Vite dev server port
  'https://church-worship-fe.yuhai-w.workers.dev'
]

const app = new Hono<{
  Bindings: Bindings
  Variables: Variables
}>()

/* ------------------------------------------------------------------ */
/* CORS                                                               */
/* ------------------------------------------------------------------ */
app.use('/*', cors({
  origin: (origin) => {
    // Echo back the origin only if it's on the allow-list.
    // Returning null denies CORS for disallowed origins.
    return origin && ALLOWED_ORIGINS.includes(origin) ? origin : null
  },
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
}))

/* ------------------------------------------------------------------ */
/* API routes                                                         */
/* ------------------------------------------------------------------ */
app.route('/api/worship', worshipRoute)
app.route('/api/worship-role', worshipRoleRoute)
app.route('/api/worship-member', worshipMemberRoute)
app.route('/api/worship-team', worshipTeamRoute)
app.route('/api/worship-team-member', worshipTeamMemberRoute)
app.route('/api/worship-participant', worshipParticipantRoute)
app.route('/api/song', songRoute)
app.route('/api/user', userRoute)
app.route('/api/song-upload-file', songUploadFileRoute)
app.route('/api/upload', uploadRoute)

/* ------------------------------------------------------------------ */
/* Health check                                                       */
/* ------------------------------------------------------------------ */
app.get('/api/health', (c) => {
  return c.json({ ok: true, service: 'church-worship-be' })
})

/* ------------------------------------------------------------------ */
/* 404                                                                */
/* ------------------------------------------------------------------ */
app.notFound((c) => {
  return c.json({ error: 'Not found' }, 404)
})

/* ------------------------------------------------------------------ */
/* Global error handler                                               */
/* ------------------------------------------------------------------ */
app.onError((err, c) => {
  console.error('[Unhandled error]', err)
  return c.json({ error: 'Internal server error' }, 500)
})

export default app
