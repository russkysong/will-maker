/**
 * /api/prenup — seat-scoped JSON API over the prenup matter engine (cut WM-2026-10-11, A5/A-AC6).
 * `handlePrenupApi(store, request)` is the tested core. Seat identity comes from the `x-seat` header;
 * real sign-in and persistent storage are NOT in this cut, so the deployed endpoint stays disabled
 * (PRENUP_API_ENABLED = false → 503) exactly like /api/assist. Access violations answer 403 JSON.
 */
import {
  AccessDenied,
  SEATS,
  questionnaireDifferences,
  readPrivateNotes,
  readQuestionnaire,
  readShared,
} from '../../src/prenup/matter'
import type { Matter, Seat, Side } from '../../src/prenup/matter'

export const PRENUP_API_ENABLED = false

export type MatterStore = Map<string, Matter>

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8' } })
}

const isSeat = (v: unknown): v is Seat => typeof v === 'string' && (SEATS as readonly string[]).includes(v)
const isSide = (v: unknown): v is Side => v === 'A' || v === 'B'

/** GET /api/prenup/:matterId/{notes|questionnaire}/:side, or /api/prenup/:matterId/{shared|differences}. */
export async function handlePrenupApi(store: MatterStore, request: Request): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'method not allowed' }, 405)
  const seat = request.headers.get('x-seat')
  if (!isSeat(seat)) return json({ error: 'unknown seat' }, 401)
  const parts = new URL(request.url).pathname.split('/').filter(Boolean) // api, prenup, id, resource, side?
  if (parts[0] !== 'api' || parts[1] !== 'prenup' || !parts[2]) return json({ error: 'not found' }, 404)
  const m = store.get(parts[2])
  if (!m) return json({ error: 'matter not found' }, 404)
  const [resource, side] = [parts[3], parts[4]]
  try {
    if (resource === 'notes' && isSide(side)) return json({ matter: m.id, client: side, notes: readPrivateNotes(m, seat, side) })
    if (resource === 'questionnaire' && isSide(side)) return json({ matter: m.id, side, questionnaire: readQuestionnaire(m, seat, side) })
    if (resource === 'shared') return json({ matter: m.id, ...readShared(m, seat) })
    if (resource === 'differences') {
      readShared(m, seat)
      const d = questionnaireDifferences(m)
      return d ? json({ matter: m.id, differences: d }) : json({ error: 'Differences appear after both partners submit.' }, 409)
    }
    return json({ error: 'not found' }, 404)
  } catch (e) {
    if (e instanceof AccessDenied) return json({ error: 'forbidden', seat, detail: e.message }, 403)
    throw e
  }
}

export async function onRequestGet(): Promise<Response> {
  if (!PRENUP_API_ENABLED) return json({ error: 'Prenup API is not enabled (no sign-in or storage in this cut).' }, 503)
  return json({ error: 'not configured' }, 503)
}
