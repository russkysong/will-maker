import { useState } from 'react'
import {
  AccessDenied,
  acknowledgeChanges,
  pendingChanges,
  QUESTIONS,
  SEATS,
  addPrivateNote,
  answerQuestion,
  createMatter,
  daysSincePresented,
  draftBlocks,
  generateDraft,
  hasCounsel,
  inviteLawyer,
  issueCounselCertificate,
  prenupPackLabel,
  presentFinalText,
  questionnaireDifferences,
  readPrivateNotes,
  readQuestionnaire,
  recordLanguage,
  setDisclosure,
  setSupportWaiver,
  sideOf,
  sign,
  signingBlocks,
  submitDisclosure,
  submitQuestionnaire,
} from '../prenup/matter'
import type { Matter, QuestionId, Seat, Side } from '../prenup/matter'
import { getPrenupPack } from '../prenup/ca'

export type PrenupStep = 'questionnaire' | 'disclosure-blocked' | 'signing' | 'seats'

const DAY = 86_400_000
const START = Date.parse('2026-11-02T10:00:00-08:00')
const SEAT_LABEL: Record<Seat, string> = { partnerA: 'Partner A', partnerB: 'Partner B', lawyerA: 'Lawyer for A', lawyerB: 'Lawyer for B' }

/** Demo matter for each screen, so QA can open a screen directly (and the checks can render it). */
function seed(step: PrenupStep, state: string): Matter {
  let m = createMatter('demo', state, 'Partner A', 'Partner B')
  if (step === 'questionnaire') return m
  m = setDisclosure(m, 'partnerA', { assets: [{ description: 'Brokerage account', value: 120000 }], debts: [], annualIncome: 150000, uploads: [{ name: 'brokerage.pdf', sha256: 'demo' }] })
  m = submitDisclosure(m, 'partnerA')
  if (step === 'disclosure-blocked') return m
  m = setDisclosure(m, 'partnerB', { assets: [], debts: [], annualIncome: 90000, uploads: [] })
  m = submitDisclosure(m, 'partnerB')
  m = inviteLawyer(m, 'partnerA', { name: 'Lawyer of A’s choosing', email: 'lawyer-a@example.invalid' })
  if (step === 'seats') {
    m = inviteLawyer(m, 'partnerB', { name: 'Lawyer of B’s choosing', email: 'lawyer-b@example.invalid' })
    m = addPrivateNote(m, 'partnerA', 'A', 'A’s private note')
    m = addPrivateNote(m, 'partnerB', 'B', 'B’s private note')
  }
  if (getPrenupPack(state)) m = generateDraft(m, 'partnerA')
  return m
}

function attempt<T>(fn: () => T): { ok: true; value: T } | { ok: false; status: number; error: string } {
  try {
    return { ok: true, value: fn() }
  } catch (e) {
    return { ok: false, status: e instanceof AccessDenied ? 403 : 400, error: (e as Error).message }
  }
}

export function PrenupPanel({ initialStep = 'questionnaire', initialState = 'CA' }: { initialStep?: PrenupStep; initialState?: string }) {
  const [state, setState] = useState(initialState)
  const [matter, setMatter] = useState<Matter>(() => seed(initialStep, initialState))
  const [seat, setSeat] = useState<Seat>('partnerA')
  const [dayOffset, setDayOffset] = useState(0)
  const [message, setMessage] = useState<string | null>(null)
  const [finalDraft, setFinalDraft] = useState('FINAL premarital agreement text v1')
  const [note, setNote] = useState('')
  const now = START + dayOffset * DAY
  const label = prenupPackLabel(state)
  const supported = !!getPrenupPack(state)
  const side: Side = sideOf(seat)

  function run(fn: (m: Matter) => Matter) {
    const r = attempt(() => fn(matter))
    if (r.ok) {
      setMatter(r.value)
      setMessage(null)
    } else setMessage(`${r.status === 403 ? '403 Forbidden: ' : 'Blocked: '}${r.error}`)
  }

  const diffs = questionnaireDifferences(matter)
  const blocksDraft = draftBlocks(matter)
  const days = daysSincePresented(matter, now)
  const ownNotes = attempt(() => readPrivateNotes(matter, seat, side))
  const otherNotes = attempt(() => readPrivateNotes(matter, seat, side === 'A' ? 'B' : 'A'))
  const waiver = matter.clauses.spousalSupportWaiver
  const signBlocks = seat === 'partnerA' || seat === 'partnerB' ? signingBlocks(matter, side, now) : []

  return (
    <div className="prenup-panel">
      <h2>Prenup drafter</h2>
      <p className="state-pack-status draft" data-testid="prenup-approval">
        <strong>{state} prenup pack: {label}</strong>
        {supported ? ' — rules below come from the official California code text; this pack has not been signed off yet.' : ' — only California is built in this version.'}
      </p>
      <div className="row">
        <label>
          State{' '}
          <select value={state} onChange={(e) => { setState(e.target.value); setMatter(seed(initialStep, e.target.value)) }}>
            {['CA', 'TX', 'NY', 'FL'].map((c) => (
              <option key={c} value={c}>{c}{getPrenupPack(c) ? '' : ' (Not supported yet)'}</option>
            ))}
          </select>
        </label>{' '}
        <label>
          Acting as{' '}
          <select value={seat} onChange={(e) => setSeat(e.target.value as Seat)} data-testid="seat">
            {SEATS.map((s) => <option key={s} value={s}>{SEAT_LABEL[s]}</option>)}
          </select>
        </label>{' '}
        <label>
          Test clock: day{' '}
          <input type="number" min={0} max={30} value={dayOffset} onChange={(e) => setDayOffset(Number(e.target.value))} data-testid="test-day" />
        </label>
      </div>
      {message ? <p className="warn-inline" role="alert" data-testid="prenup-message">{message}</p> : null}
      {!supported ? <p>{state}: Not supported yet.</p> : (
        <>
          <section>
            <h3>1. Questionnaire ({SEAT_LABEL[seat]})</h3>
            {(['A', 'B'] as const).map((s) => {
              const r = attempt(() => readQuestionnaire(matter, seat, s))
              return (
                <div key={s} data-testid={`questionnaire-${s}`}>
                  <h4>Partner {s} {matter.questionnaires[s].submitted ? '(submitted)' : '(not submitted)'}</h4>
                  {!r.ok ? <p className="muted">Hidden until both partners submit.</p> : (
                    <ul>
                      {QUESTIONS.map((q) => (
                        <li key={q.id}>
                          {q.label}:{' '}
                          {seat === `partner${s}` && !matter.questionnaires[s].submitted ? (
                            <input value={r.value.answers[q.id] ?? ''} onChange={(e) => run((m) => answerQuestion(m, seat, q.id as QuestionId, e.target.value))} />
                          ) : <strong>{r.value.answers[q.id] ?? '—'}</strong>}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
            {seat.startsWith('partner') ? <button type="button" className="btn" onClick={() => run((m) => submitQuestionnaire(m, seat))}>Submit my answers</button> : null}
            {diffs ? (
              <div data-testid="differences">
                <h4>Where your answers differ ({diffs.length})</h4>
                <ul>{diffs.map((d) => <li key={d.question}>{d.label}: A “{d.A}” / B “{d.B}”</li>)}</ul>
              </div>
            ) : null}
          </section>
          <section>
            <h3>2. Financial disclosure</h3>
            <ul>
              {(['A', 'B'] as const).map((s) => (
                <li key={s}>Partner {s}: {matter.disclosures[s].submitted ? `submitted (assets ${matter.disclosures[s].assets.length}, debts ${matter.disclosures[s].debts.length}, income ${matter.disclosures[s].annualIncome}, uploads ${matter.disclosures[s].uploads.length})` : 'not submitted'}</li>
              ))}
            </ul>
            {seat.startsWith('partner') && !matter.disclosures[side].submitted ? (
              <button type="button" className="btn ghost" onClick={() => run((m) => submitDisclosure(setDisclosure(m, seat, { assets: [], debts: [], annualIncome: 0, uploads: [] }), seat))}>
                Submit my disclosure (demo: empty schedules)
              </button>
            ) : null}
            {blocksDraft.length ? (
              <div className="validation-banner" data-testid="draft-blocked">{blocksDraft.map((b) => <p key={b.message}>{b.message}</p>)}</div>
            ) : (
              <button type="button" className="btn" onClick={() => run((m) => generateDraft(m, seat))}>Generate shared draft</button>
            )}
          </section>
          <section>
            <h3>3. Seats, shared draft and private notes</h3>
            <ul>
              <li>Lawyer for A: {matter.lawyers.A ? `${matter.lawyers.A.name} (${matter.lawyers.A.email})` : 'not invited'}{hasCounsel(matter, 'A') ? ' — independent-counsel certificate issued' : ''}</li>
              <li>Lawyer for B: {matter.lawyers.B ? `${matter.lawyers.B.name} (${matter.lawyers.B.email})` : 'not invited'}{hasCounsel(matter, 'B') ? ' — independent-counsel certificate issued' : ''}</li>
            </ul>
            {seat.startsWith('partner') ? (
              <button type="button" className="btn ghost" onClick={() => run((m) => inviteLawyer(m, seat, { name: `Lawyer chosen by Partner ${side}`, email: `lawyer-${side.toLowerCase()}@example.invalid` }))}>
                Invite my own lawyer (any lawyer)
              </button>
            ) : (
              <button type="button" className="btn ghost" onClick={() => run((m) => issueCounselCertificate(m, seat, now))}>Issue independent-counsel certificate for my client</button>
            )}
            <pre data-testid="shared-draft">{matter.sharedDraft ?? '(no shared draft yet)'}</pre>
            <p>Redlines: {matter.redlines.length ? matter.redlines.map((r) => `${SEAT_LABEL[r.author]}: ${r.text}`).join(' · ') : 'none'}</p>
            <h4>Private notes — Partner {side}</h4>
            {ownNotes.ok ? <ul>{ownNotes.value.map((n, i) => <li key={i}>{SEAT_LABEL[n.author]}: {n.text}</li>)}</ul> : <p>{ownNotes.error}</p>}
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Private note" />{' '}
            <button type="button" className="btn ghost" onClick={() => run((m) => addPrivateNote(m, seat, side, note))}>Add private note</button>
            <h4>Private notes — Partner {side === 'A' ? 'B' : 'A'}</h4>
            <p data-testid="other-notes">{otherNotes.ok ? 'visible' : `403 Forbidden: ${otherNotes.error}`}</p>
          </section>
          <section>
            <h3>4. Spousal-support waiver</h3>
            <label>
              <input type="checkbox" checked={waiver.enabled} onChange={(e) => run((m) => setSupportWaiver(m, seat, e.target.checked, ['A', 'B'], now))} /> Include a mutual spousal-support waiver
            </label>
            {waiver.enabled ? <p>{waiver.enforcedAgainst.every((s) => hasCounsel(matter, s)) ? 'Waiver clause unblocked (counsel certificate on file for each partner it binds).' : 'Waiver clause blocked until each partner it binds has an independent-counsel certificate (Cal. Fam. Code § 1612(c)).'}</p> : null}
          </section>
          <section>
            <h3>5. Final text and signing</h3>
            <textarea value={finalDraft} onChange={(e) => setFinalDraft(e.target.value)} rows={2} />{' '}
            <button type="button" className="btn ghost" onClick={() => run((m) => presentFinalText(m, seat, finalDraft, now))}>Show final text (starts / restarts the 7-day clock)</button>
            <p data-testid="clock">{days === null ? 'Final text not shown yet.' : `Day ${days} since this final text was shown (signing opens on day 7).`}</p>
            {seat.startsWith('partner') ? (
              <>
                {!hasCounsel(matter, side) ? (
                  <p>
                    You have no independent-counsel certificate. Language of the agreement: English.{' '}
                    <button type="button" className="btn ghost" onClick={() => run((m) => recordLanguage(m, seat, 'English', 'proficient', now))}>I read English well enough to understand it</button>{' '}
                    <button type="button" className="btn ghost" onClick={() => run((m) => recordLanguage(m, seat, 'English', 'translation-needed', now))}>I need a translation</button>
                  </p>
                ) : null}
                {pendingChanges(matter, side).length ? (
                  <div className="validation-banner" data-testid="pending-changes">
                    {pendingChanges(matter, side).map((c, i) => <p key={i}>Changed by {SEAT_LABEL[c.by]}: {c.summary}. Any earlier signatures were cleared.</p>)}
                    <button type="button" className="btn ghost" onClick={() => run((m) => acknowledgeChanges(m, seat, now))}>I have reviewed this change</button>
                  </div>
                ) : null}
                <ul data-testid="sign-blocks">{signBlocks.map((b) => <li key={b.message}>{b.message}{b.cite ? ` (${b.cite})` : ''}</li>)}</ul>
                <button type="button" className="btn" disabled={signBlocks.length > 0} onClick={() => run((m) => sign(m, seat, now))}>Sign</button>
                <p>Signed: {matter.signatures.map((s) => `Partner ${s.side}`).join(', ') || 'nobody yet'}</p>
              </>
            ) : null}
          </section>
        </>
      )}
    </div>
  )
}
