/**
 * POST /api/assist — optional Workers AI clause assist.
 * Disabled unless ASSIST_ENABLED is flipped.
 * When enabled, POST is limited to 10 requests per IP per minute.
 */

interface AiBinding {
  run(
    model: string,
    input: Record<string, unknown>,
  ): Promise<{
    response?: string
    choices?: Array<{ message?: { content?: string } }>
  }>
}

interface RateLimitKv {
  get(key: string): Promise<string | null>
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>
}

interface Env {
  AI?: AiBinding
  RATE_LIMIT?: RateLimitKv
}

/** Pilot default: refuse hosted inference (use BYO-AI instructions instead). */
export const ASSIST_ENABLED = false

const MAX_BRIEF = 4000
const MAX_BODY_BYTES = 12_000
export const ASSIST_RATE_LIMIT = 10
export const ASSIST_RATE_WINDOW_MS = 60_000
const RATE_KEY_PREFIX = 'wm-assist:'

const SYSTEM = `You are Will Maker's optional clause assistant (Cloudflare Workers AI).
Draft professional American will language.
Use the supplied Pack. Default: us-upc-core (General). Apply Virginia law only for us-va. For us-dc, use D.C. Code § 18-103 for paper execution; §§ 20-312 and 20-324 for probate proof. Section 18-908 self-proof applies to electronic wills, not the paper packet. Never attach a Virginia or UPC affidavit to a D.C. paper will.
Rules:
- Never invent a bare "Notary" line as a complete self-proving affidavit; if asked for SPA, outline that the statutory officer certificate (venue, appearances, subscribed/sworn) must come from the pack engine / statute.
- Keep guardian of the person separate from UTMA/trust/conservator property paths.
- No-contest clauses need an expressly named recipient for any nominal gift — never an unidentified class.
- Output plain draft text only (no markdown fences unless useful headings).
- Do not append disclaimers or attorney-review banners.`

function corsHeaders(): HeadersInit {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
  }
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...corsHeaders() },
  })
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, { status: 204, headers: corsHeaders() })
}

type RateBucket = { windowStart: number; count: number }
const memoryRateBuckets = new Map<string, RateBucket>()

export function resetAssistRateLimitForTests(): void {
  memoryRateBuckets.clear()
}

function clientIp(request: Request): string {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  )
}

function rateLimitError(retryAfter: number): Response {
  return new Response(JSON.stringify({ error: 'Too many requests. Try again in a minute.' }), {
    status: 429,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'Retry-After': String(retryAfter),
      ...corsHeaders(),
    },
  })
}

function memoryRateLimitResponse(key: string, now: number): Response | null {
  const current = memoryRateBuckets.get(key)
  if (!current || now - current.windowStart >= ASSIST_RATE_WINDOW_MS) {
    memoryRateBuckets.set(key, { windowStart: now, count: 1 })
    return null
  }
  current.count += 1
  if (current.count <= ASSIST_RATE_LIMIT) return null
  for (const [bucketKey, bucket] of memoryRateBuckets) {
    if (now - bucket.windowStart >= ASSIST_RATE_WINDOW_MS * 2) memoryRateBuckets.delete(bucketKey)
  }
  const retryAfter = Math.max(1, Math.ceil((ASSIST_RATE_WINDOW_MS - (now - current.windowStart)) / 1000))
  return rateLimitError(retryAfter)
}

async function kvRateLimitResponse(kv: RateLimitKv, key: string, now: number): Promise<Response | null> {
  const windowId = Math.floor(now / ASSIST_RATE_WINDOW_MS)
  const kvKey = `${RATE_KEY_PREFIX}${key}:${windowId}`
  const retryAfter = Math.max(1, Math.ceil(((windowId + 1) * ASSIST_RATE_WINDOW_MS - now) / 1000))
  try {
    const current = Number.parseInt((await kv.get(kvKey)) ?? '0', 10) || 0
    if (current >= ASSIST_RATE_LIMIT) return rateLimitError(retryAfter)
    await kv.put(kvKey, String(current + 1), { expirationTtl: 120 })
  } catch {
    return memoryRateLimitResponse(key, now)
  }
  return null
}

async function rateLimitResponse(request: Request, env: Env): Promise<Response | null> {
  const now = Date.now()
  const key = clientIp(request)
  if (env.RATE_LIMIT) return kvRateLimitResponse(env.RATE_LIMIT, key, now)
  return memoryRateLimitResponse(key, now)
}

/** Parse and validate assist JSON body. Exported so tests can cover the enabled path without flipping the pilot flag. */
export function parseAssistBody(raw: string):
  | { ok: true; brief: string; packId: 'us-va' | 'us-dc' | 'us-upc-core'; kind: string }
  | { ok: false; status: number; error: string } {
  if (raw.length > MAX_BODY_BYTES) {
    return { ok: false, status: 413, error: `Request body max ${MAX_BODY_BYTES} bytes` }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw) as unknown
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON body' }
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, status: 400, error: 'JSON body must be an object' }
  }

  const body = parsed as Record<string, unknown>
  if (typeof body.brief !== 'string') {
    return { ok: false, status: 400, error: 'brief must be a string' }
  }

  const brief = body.brief.trim()
  if (!brief) return { ok: false, status: 400, error: 'brief is required' }
  if (brief.length > MAX_BRIEF) {
    return { ok: false, status: 400, error: `brief max ${MAX_BRIEF} characters` }
  }

  const packId = body.packId === 'us-upc-core' ? 'us-upc-core' : body.packId === 'us-va' ? 'us-va' : body.packId === 'us-dc' ? 'us-dc' : null
  if (body.packId !== undefined && packId === null) {
    return { ok: false, status: 400, error: 'packId must be us-va, us-dc, or us-upc-core' }
  }

  const kind = typeof body.kind === 'string' && body.kind.trim() ? body.kind.trim() : 'clause'
  if (kind.length > 40) return { ok: false, status: 400, error: 'kind too long' }

  return { ok: true, brief, packId: packId ?? 'us-upc-core', kind }
}

/** Internal entry used by Pages and by tests (`enabled` override). */
export async function handleAssistPost(
  context: { request: Request; env: Env },
  options: { enabled?: boolean } = {},
): Promise<Response> {
  const enabled = options.enabled ?? ASSIST_ENABLED
  const { request, env } = context

  if (!enabled) {
    return json(
      {
        error:
          'Hosted Workers AI assist is disabled. Copy BYO-AI instructions from the Agent tab instead.',
      },
      503,
    )
  }

  const limited = await rateLimitResponse(request, env)
  if (limited) return limited

  const raw = await request.text()
  const parsed = parseAssistBody(raw)
  if (!parsed.ok) {
    return json({ error: parsed.error }, parsed.status)
  }

  if (!env.AI) {
    return json(
      {
        error: 'Workers AI binding not configured. Deploy with wrangler (ai binding) or run wrangler pages dev.',
      },
      503,
    )
  }

  const user = `Pack: ${parsed.packId}. Kind: ${parsed.kind}.\nLawyer brief:\n${parsed.brief}`

  try {
    const result = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: user },
      ],
      max_tokens: 1200,
    })

    const draft =
      result.response ||
      result.choices?.[0]?.message?.content ||
      ''

    if (!draft.trim()) {
      return json({ error: 'Empty model response' }, 502)
    }

    return json({
      draft: draft.trim(),
      engine: 'workers-ai',
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Workers AI failed'
    return json({ error: message }, 502)
  }
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  return handleAssistPost(context)
}
