/**
 * POST /api/assist — optional Workers AI clause assist.
 * Disabled unless ASSIST_ENABLED is flipped and access controls exist.
 * Kept after the Agent panel's Run assist button was removed (PR #20): it stays off, and existing state-pack checks import parseAssistBody.
 */

import { STATE_CODES } from '../../src/packs/schema'
import type { PackId } from '../../src/packs/schema'

interface AiBinding {
  run(
    model: string,
    input: Record<string, unknown>,
  ): Promise<{
    response?: string
    choices?: Array<{ message?: { content?: string } }>
  }>
}

interface Env {
  AI?: AiBinding
}

function isAssistPackId(v: unknown): v is PackId {
  return typeof v === 'string' && (STATE_CODES as readonly string[]).some((c) => `us-${c.toLowerCase()}` === v)
}

/** Pilot default: refuse hosted inference (use BYO-AI instructions instead). */
export const ASSIST_ENABLED = false

const MAX_BRIEF = 4000
const MAX_BODY_BYTES = 12_000

const SYSTEM = `You are Will Maker's optional clause assistant (Cloudflare Workers AI).
Draft professional American will language.
Jurisdiction: the state pack named in the request (51 jurisdiction packs: all 50 states + DC, each with its open items flagged; statutory self-proving text is supplied only for Virginia). Never present state statutory text you were not given; mark it TODO.
For us-dc, use D.C. Code § 18-103 for paper execution; §§ 20-312 and 20-324 for probate proof. Section 18-908 self-proof applies to electronic wills, not the paper packet. Never attach a Virginia or model-UPC affidavit to a D.C. paper will.
Rules:
- Never invent a bare "Notary" line as a complete self-proving affidavit; if asked for SPA, outline that the statutory officer certificate (venue, appearances, subscribed/sworn) must come from the pack engine / statute.
- Keep guardian of the person separate from UTMA/trust/conservator property paths.
- No-contest clauses need an expressly named recipient for any nominal gift — never an unidentified class.
- Output plain draft text only (no markdown fences unless useful headings).
- Do not append disclaimers or review banners.`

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

/** Parse and validate assist JSON body. Exported so tests can cover the enabled path without flipping the pilot flag. */
export function parseAssistBody(raw: string):
  | { ok: true; brief: string; packId: PackId | null; kind: string }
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

  const packId = isAssistPackId(body.packId) ? body.packId : null
  if (body.packId !== undefined && packId === null) {
    return { ok: false, status: 400, error: 'packId must be a state pack id such as us-va or us-dc' }
  }

  const kind = typeof body.kind === 'string' && body.kind.trim() ? body.kind.trim() : 'clause'
  if (kind.length > 40) return { ok: false, status: 400, error: 'kind too long' }

  return { ok: true, brief, packId, kind }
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

  const user = `Pack: ${parsed.packId ?? 'unspecified (ask which state governs)'}. Kind: ${parsed.kind}.\nLawyer brief:\n${parsed.brief}`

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
