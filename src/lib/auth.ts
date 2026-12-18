/**
 * Auth0 JWT verification helpers using the `jose` library.
 *
 * Verifies the access token issued by Auth0 against the tenant's JWKS endpoint
 * (https://<domain>/.well-known/jwks.json). On success returns the decoded
 * payload, from which the `sub` claim is used as the user's `userId`.
 */
import { jwtVerify, createRemoteJWKSet, type JWTPayload } from 'jose'
import type { Bindings, Auth0Payload } from '../types'

/**
 * In-memory cache of JWKS key finders per Auth0 domain so we don't rebuild the
 * client on every request. `createRemoteJWKSet` already caches fetched keys
 * internally with a TTL; this map simply avoids recreating the URL object.
 */
const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>()

function getJwks(domain: string) {
  let jwks = jwksCache.get(domain)
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`https://${domain}/.well-known/jwks.json`))
    jwksCache.set(domain, jwks)
  }
  return jwks
}

/**
 * Verify an Auth0 access token and return its decoded payload.
 *
 * Validates the signature, expiration, issuer, and audience.
 *
 * @throws If the token is invalid, expired, or has the wrong issuer/audience.
 */
export async function verifyAuth0Token(
  token: string,
  env: Bindings,
): Promise<Auth0Payload> {
  const { AUTH0_DOMAIN, AUTH0_AUDIENCE } = env

  const { payload } = await jwtVerify(token, getJwks(AUTH0_DOMAIN), {
    issuer: `https://${AUTH0_DOMAIN}/`,
    audience: AUTH0_AUDIENCE,
    // Allow a small clock skew between the Worker and Auth0
    clockTolerance: 30,
  })

  return payload as unknown as Auth0Payload
}

export type { JWTPayload }
