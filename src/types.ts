/**
 * Shared TypeScript types for the Cloudflare Workers backend.
 */

/**
 * Cloudflare environment bindings declared in wrangler.toml / .dev.vars and
 * available inside the Worker as `env.<name>`.
 */
export interface Bindings {
  /** D1 database binding (application data) */
  DB: D1Database
  /** R2 bucket binding (file storage) */
  BUCKET: R2Bucket
  /** Auth0 tenant domain, e.g. your-tenant.us.auth0.com */
  AUTH0_DOMAIN: string
  /** Auth0 API audience, e.g. https://api.yourapp.com */
  AUTH0_AUDIENCE: string
}

/**
 * Variables set by middleware and available downstream in the request context.
 */
export interface Variables {
  /** The Auth0 user `sub` extracted from the verified JWT */
  userId: string
}

/**
 * Payload returned by Auth0 after successful JWT verification.
 */
export interface Auth0Payload {
  /** Unique user identifier (used as userId throughout the app) */
  sub: string
  /** Token issuer, e.g. https://your-tenant.us.auth0.com/ */
  iss: string
  /** Token audience */
  aud: string | string[]
  /** Expiration timestamp (seconds) */
  exp: number
  /** Issued-at timestamp (seconds) */
  iat: number
  [key: string]: unknown
}

/**
 * Worship service resource.
 */
export interface Worship {
  id: number
  name: string
  worship_date: string
}

/**
 * Worship team resource.
 */
export interface WorshipTeam {
  id: number
  name: string
}

/**
 * Worship team member resource (junction table between a team, a member, and a role).
 */
export interface WorshipTeamMember {
  id: number
  worship_team_id: string
  member_id: string
  role_id: string | null
}

/** Song resource. */
export interface Song {
  id: number
  name: string
  pattern: string | null
  active_ind: number
}

/** SongUploadFile resource. */
export interface SongUploadFile {
  id: number
  song_id: string
  file_key: string
  file_name: string
  active_ind: number
}
