import { CLAUSE_TOPICS } from './precedents'

export type LabMode = 'practice' | 'example' | 'repair'
export interface Lesson {
  id: string
  title: string
  prompt: string
  hint: string
  repair: string
  points: string[]
  example: { text: string; why: string }[]
  question: { prompt: string; choices: { label: string; feedback: string; recommended?: boolean }[] }
  sources: { label: string; href: string }[]
}
const upc = { label: 'Uniform Law Commission · Uniform Probate Code', href: 'https://www.uniformlaws.org/viewdocument/final-act-78?CommunityKey=35a4e3e3-de91-4527-aeec-26b1fc41b1c3&tab=librarydocuments' }
export const CASE_FACTS = [
  'Rowan Ellis is 52, unmarried, and reports no children. Domicile and the proposed signing location have not yet been confirmed.',
  'Rowan wants Alex Rivera to act as executor, with Sam Patel as successor.',
  'The blue-dial wristwatch goes to Maya Chen if she survives Rowan by 30 days; otherwise to Noah Park if he meets the same condition. If neither does, it joins the residue.',
  'The residue goes 60% to Maya and 40% to Noah, subject to the same 30-day survival condition. If only one survives, that person receives all the residue. If neither survives, it goes to River Arts Foundation.',
  'All named individuals are adults. The foundation’s exact legal identity needs confirmation. A retirement account already names Noah as beneficiary; Rowan wants that designation kept separate from will gifts.',
]
export const LESSONS: Lesson[] = [
  {
    id: 'intake', title: 'Client instructions',
    prompt: 'Prepare the follow-up questions you would ask Rowan before drafting. Separate known instructions from facts still to confirm.',
    hint: 'Start with jurisdiction, relationships, ownership, beneficiary identity, existing documents and the retirement designation.',
    repair: 'Ready to draft: Rowan lives somewhere in the United States. Put every asset, including the retirement account, into the will. River Arts is probably the right charity name.',
    points: ['Confirm domicile and proposed execution location before choosing signing provisions.', 'Confirm family history, existing wills and any obligations affecting the instructions.', 'Verify ownership, the retirement designation and the foundation’s exact legal identity. Record unresolved facts as questions.'],
    example: [
      { text: 'Confirm Rowan’s domicile and where signing will occur; identify any existing will or codicil.', why: 'An intake record distinguishes instructions from assumptions before a drafting framework is chosen.' },
      { text: 'Confirm family history and asset ownership. Check the retirement beneficiary record separately. Obtain the foundation’s exact legal name and identifying details.', why: 'Names and ownership need evidence; the retirement instruction is a separate planning task.' },
    ],
    question: { prompt: 'The retirement statement names Noah. What should you do with that information?', choices: [
      { label: 'List the account as a new gift to Maya in the will.', feedback: 'That changes Rowan’s stated instruction and assumes the will controls the account. Check the account records first.' },
      { label: 'Record and verify the beneficiary designation separately.', feedback: 'That follows Rowan’s instruction. Keep the designation review distinct from gifts of probate property.', recommended: true },
      { label: 'Ignore the account entirely.', feedback: 'It still belongs in intake and the planning inventory, even when it is not drafted as a will gift.' },
    ] }, sources: [upc],
  },
  {
    id: 'family', title: 'Identity and family',
    prompt: 'Draft a short opening and family statement using only the facts supplied. Put any unanswered questions in your intake notes.',
    hint: 'Identify Rowan and the instrument, then state the reported family facts without inventing a spouse, children or place of residence.',
    repair: 'I, Rowan Ellis of Virginia, leave this will for my spouse and our children. My family will be defined later.',
    points: ['Use Rowan’s full name and identify the instrument as a will.', 'Reflect the unmarried/no-children instructions; do not introduce a spouse or child.', 'Leave domicile unresolved until confirmed, and revisit the statement if intake changes.'],
    example: [
      { text: 'Last Will and Testament of Rowan Ellis', why: 'A clear title identifies the document and its maker.' },
      { text: 'I, Rowan Ellis, make this my Last Will and Testament. I am not married and I have no children.', why: 'This uses the supplied facts. Add the confirmed domicile and address any existing instruments after completing intake.' },
    ],
    question: { prompt: 'You later discover a prior marriage and an adopted child. What changes?', choices: [
      { label: 'Nothing; keep the original statement.', feedback: 'The statement no longer reflects the known facts. Revisit both intake and the dispositive instructions.' },
      { label: 'Correct the family statement and reconfirm Rowan’s instructions.', feedback: 'Update the facts and ask how the new information affects the intended plan before revising gifts.', recommended: true },
      { label: 'Automatically give the child all property.', feedback: 'That invents an instruction. Identify the applicable rules and obtain Rowan’s instructions.' },
    ] }, sources: [upc],
  },
  {
    id: 'fiduciaries', title: 'Executor and successor',
    prompt: 'Draft an executor appointment that carries out Rowan’s first and second choices and explains when the successor serves.',
    hint: 'A named alternate needs a trigger: the first nominee cannot or will not serve, or ceases to serve.',
    repair: 'My executor is Alex. If that does not work, someone in my family can take over.',
    points: ['Identify Alex Rivera as the primary nominee.', 'Identify Sam Patel as successor and state the substitution trigger.', 'Keep appointment separate from gifts: being executor does not itself give Alex the residue.'],
    example: [
      { text: 'I nominate Alex Rivera as executor of my estate. If Alex is unable or unwilling to serve, or ceases to serve, I nominate Sam Patel as successor executor.', why: 'Full names and a substitution trigger carry out both choices without adding a beneficiary.' },
    ],
    question: { prompt: 'Alex declines the appointment. What should your clause make clear?', choices: [
      { label: 'Sam is the nominated successor.', feedback: 'A clear inability/unwillingness trigger makes the second nomination usable in this scenario.', recommended: true },
      { label: 'Alex receives the residue instead.', feedback: 'Appointment and beneficial gifts are different instructions. The case gives no residue gift to Alex.' },
      { label: 'Any family member automatically becomes executor.', feedback: 'That omits Rowan’s named second choice. State the successor nomination expressly.' },
    ] }, sources: [{ label: 'Cornell LII · Executor', href: 'https://www.law.cornell.edu/wex/executor' }],
  },
  {
    id: 'gifts', title: 'Gifts and residue',
    prompt: 'Draft the watch gift and residue disposition. Apply Rowan’s survival condition and spell out what happens when one or both recipients fail it.',
    hint: 'Trace three paths: Maya and Noah both survive; only one survives; neither survives. Then account for the watch separately.',
    repair: 'Maya gets my watch. The rest goes 60% to Maya and 60% to Noah. If they die, my executor decides.',
    points: ['Identify the blue-dial wristwatch, first recipient, alternate and route into residue if both fail.', 'Use 60% / 40%, totaling 100%, with the 30-day condition.', 'State the surviving recipient’s share and the foundation fallback; verify the foundation’s identity before completing its name.'],
    example: [
      { text: 'I give my blue-dial wristwatch to Maya Chen if she survives me by 30 days; otherwise to Noah Park if he survives me by 30 days. If neither qualifies, the watch forms part of my residue.', why: 'The description and ordered alternatives resolve the specific gift without giving the executor a new dispositive choice.' },
      { text: 'I give my residue 60% to Maya Chen and 40% to Noah Park, provided each survives me by 30 days. If only one qualifies, I give all my residue to that person. If neither qualifies, I give my residue to [confirmed legal identity of River Arts Foundation].', why: 'The percentages and fallback paths reflect the instructions. The bracket records an unresolved identity rather than inventing it.' },
    ],
    question: { prompt: 'Maya dies before Rowan; Noah survives Rowan by 30 days. What outcome is intended?', choices: [
      { label: 'Noah takes the watch and all the residue.', feedback: 'That follows the ordered watch gift and the all-to-the-surviving-recipient instruction. Check that both appear in your wording.', recommended: true },
      { label: 'Noah takes only 40% of the residue.', feedback: 'The case instructs that a sole qualifying recipient takes all the residue. Draft that branch explicitly.' },
      { label: 'Alex chooses where Maya’s share goes.', feedback: 'Rowan has already given the fallback instruction; do not substitute executor discretion.' },
    ] }, sources: [{ label: 'Cornell LII · Residuary estate', href: 'https://www.law.cornell.edu/wex/residuary_estate' }, upc],
  },
  {
    id: 'signing', title: 'Execution plan',
    prompt: 'Write a closing checklist for the typed draft. Identify what must be established before selecting the execution and proof provisions.',
    hint: 'Distinguish document preparation, the actual signing event, self-proof and custody of the original.',
    repair: 'Print the draft, add a Notary line, and mark it signed. A typed transcription of a handwritten will proves how it was executed.',
    points: ['Confirm the applicable jurisdiction and check its execution and self-proof requirements against the source.', 'Plan signature/witness arrangements for the actual instrument; leave dates and completion facts blank until they occur.', 'Record original-document custody. For handwritten material, inspect the original and identify the applicable handwriting/proof path.'],
    example: [
      { text: 'Confirm domicile, signing location and applicable execution requirements. Select the corresponding signature, attestation and any self-proof provisions. Arrange the required participants and signing sequence.', why: 'Preparation is a checklist of actions, not evidence that a signing ceremony has happened.' },
      { text: 'After execution, record the actual date, participants and custody of the original. If the instrument is handwritten, inspect that original and separately check the handwriting and proof requirements.', why: 'A transcription supplies words for review; it does not establish the appearance or execution of the original.' },
    ],
    question: { prompt: 'A handwritten note arrives as typed text. What is the next useful step?', choices: [
      { label: 'Automatically add typed-will witness blocks and call it complete.', feedback: 'First identify the instrument and inspect the original. A new typed block does not establish the history of the handwritten note.' },
      { label: 'Inspect the original and identify the applicable execution/proof path.', feedback: 'That distinguishes transcription review from original-document and execution evidence.', recommended: true },
      { label: 'Assume the typed text verifies handwriting and signatures.', feedback: 'The transcription does not show handwriting, alterations or original signatures.' },
    ] }, sources: [upc],
  },
]

export interface LabProgress {
  mode: LabMode
  lessonId: string
  answers: Record<string, string>
  choices: Record<string, number>
  reviewed: string[]
}
export const LAB_KEY = 'will-maker:lab:v1'
const modes = ['practice', 'example', 'repair']
const keys = LESSONS.flatMap(l => ['practice', 'repair'].map(m => `${m}:${l.id}`))
const answerKeys = [...keys, ...CLAUSE_TOPICS.map(t => `precedent:${t.id}`)]
export const canReview = (text: string) => !!text.trim()
export const isReviewed = (progress: LabProgress, key: string) => progress.reviewed.includes(key) && canReview(progress.answers[key] || '')
export const createLabProgress = (): LabProgress => ({ mode: 'practice', lessonId: LESSONS[0].id, answers: {}, choices: {}, reviewed: [] })
export function parseLabProgress(raw: string): LabProgress {
  if (raw.length > 500_000) throw new Error('Exercise data is too large.')
  const envelope = JSON.parse(raw)
  const p = envelope?.progress
  if (envelope?.version !== 1 || !p || !modes.includes(p.mode) || !LESSONS.some(l => l.id === p.lessonId)
    || !p.answers || typeof p.answers !== 'object' || Array.isArray(p.answers)
    || !p.choices || typeof p.choices !== 'object' || Array.isArray(p.choices)
    || !Array.isArray(p.reviewed) || p.reviewed.some((k: unknown) => typeof k !== 'string' || !keys.includes(k))) throw new Error('Saved exercises have an unsupported format.')
  const answers: Record<string, string> = {}
  const choices: Record<string, number> = {}
  for (const [key, value] of Object.entries(p.answers)) {
    if (!answerKeys.includes(key) || typeof value !== 'string' || value.length > 20_000) throw new Error('Saved exercise answer is unreadable.')
    answers[key] = value
  }
  for (const [key, value] of Object.entries(p.choices)) {
    if (!keys.includes(key) || !Number.isInteger(value) || Number(value) < 0 || Number(value) >= LESSONS.find(l => key.endsWith(`:${l.id}`))!.question.choices.length) throw new Error('Saved exercise response is unreadable.')
    choices[key] = value as number
  }
  return { mode: p.mode, lessonId: p.lessonId, answers, choices, reviewed: [...new Set<string>(p.reviewed)] }
}
export function loadLabProgress(storage: Pick<Storage, 'getItem'>): LabProgress {
  const raw = storage.getItem(LAB_KEY)
  return raw ? parseLabProgress(raw) : createLabProgress()
}
export function saveLabProgress(storage: Pick<Storage, 'setItem'>, progress: LabProgress) {
  const raw = JSON.stringify({ version: 1, progress })
  parseLabProgress(raw)
  storage.setItem(LAB_KEY, raw)
}

export function formatLabNotes(progress: LabProgress): string {
  return ['Drafting Lab — Exercise notes', '', 'Rowan Ellis (fictional matter)', ...CASE_FACTS, '',
    ...LESSONS.flatMap(l => [l.title, 'Draft a matter:', progress.answers[`practice:${l.id}`] || '(No attempt)', 'Repair a will:', progress.answers[`repair:${l.id}`] || '(No attempt)', '']),
    'Precedent adaptation exercises', '', ...CLAUSE_TOPICS.flatMap(t => [t.title, t.exercise, progress.answers[`precedent:${t.id}`] || '(No attempt)', '']),
  ].join('\n')
}
