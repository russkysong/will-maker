export interface Precedent {
  id: string
  title: string
  jurisdiction: string
  issuer: string
  version: string
  checked: string
  url: string
  access: 'publisher-original'
  relatedUrl?: string
  relatedLabel?: string
  focus: { section: string; note: string }[]
}
const tx = { jurisdiction: 'Texas', issuer: 'Supreme Court of Texas', version: 'Misc. Dkt. 23-9037 · 2023 forms', checked: '2026-10-22', access: 'publisher-original' as const }
export const PRECEDENTS: Precedent[] = [
  { ...tx, id: 'tx-single-children', title: 'Unmarried · with children', url: 'https://www.txcourts.gov/media/1456662/will-unmarried-w-children-english.pdf', focus: [
    { section: 'Sections 3–4 · Gifts and executor', note: 'Read the gift paths separately from the executor’s administrative role.' },
    { section: 'Sections 5–6 · Custodian and guardian', note: 'Compare management of an inheritance with care of a child.' },
    { section: 'Sections 7–8 · Survival and execution', note: 'Trace how the survival provision interacts with each gift.' },
  ] },
  { ...tx, id: 'tx-married-children', title: 'Married · with children', url: 'https://www.txcourts.gov/media/1456664/will-married-w-children-english.pdf', focus: [
    { section: 'Sections 1–3 · Family and gifts', note: 'Compare family identification and the order of alternative recipients.' },
    { section: 'Section 4 · Independent executor', note: 'Distinguish succession, bond, powers and administration provisions.' },
    { section: 'Sections 5–6 · Minors', note: 'Keep the custodian provision distinct from the guardian nomination.' },
  ] },
  { ...tx, id: 'tx-single-no-children', title: 'Unmarried · without children', url: 'https://www.txcourts.gov/media/1456663/will-unmarried-w-no-children-english.pdf', focus: [
    { section: 'Sections 2–3 · Distributions', note: 'Follow the remaining-property instructions after specific gifts.' },
    { section: 'Sections 4–5 · Administration', note: 'Consider a young recipient even where the maker has no children.' },
    { section: 'Sections 6–7 · Survival and execution', note: 'Identify the scope of the survival condition and the signing provisions.' },
  ] },
  { ...tx, id: 'tx-married-no-children', title: 'Married · without children', url: 'https://www.txcourts.gov/media/1456661/will-married-w-no-children-english.pdf', focus: [
    { section: 'Sections 1–3 · Spouse and alternatives', note: 'Ask what happens if the spouse does not take the gift.' },
    { section: 'Section 4 · Executor', note: 'Compare the succession mechanism with the separate gift provisions.' },
    { section: 'Sections 6–7 · Closing', note: 'Read the law, survival and proof provisions together.' },
  ] },
  { id: 'me-statutory', title: 'Maine statutory will', jurisdiction: 'Maine', issuer: 'Maine Legislature', version: '18-C §2-517 · PDF generated 2025-10-20', checked: '2026-10-22', access: 'publisher-original', url: 'https://legislature.maine.gov/statutes/18-c/title18-Csec2-517.pdf', focus: [
    { section: 'Article 2 · Property', note: 'Compare item gifts, alternative residue choices and undistributed property.' },
    { section: 'Article 3 · Nominations', note: 'Compare the separate guardian, conservator and personal representative roles.' },
    { section: 'Witness and self-proof blocks', note: 'Identify the distinct execution and proof sections in the original.' },
  ] },
  { id: 'mi-statutory', title: 'Michigan statutory will', jurisdiction: 'Michigan', issuer: 'Michigan Legislature · hosted by Kalamazoo County', version: 'Planning for Your Peace of Mind · revised May 2022', checked: '2026-10-22', access: 'publisher-original', url: 'https://www.kalcounty.gov/DocumentCenter/View/1488/A-Guide-to-Medical-and-Legal-Decisions-PDF', relatedUrl: 'https://www.legislature.mi.gov/documents/2023-2024/publicact/archive/2023-PA-0072.htm', relatedLabel: 'Compare 2023 PA 72 · §2519 amendment', focus: [
    { section: 'Article 1 · Declarations', note: 'Read the family blanks alongside the definitions at the end.' },
    { section: 'Articles 2–3 · Assets and nominations', note: 'Compare gifts and administrative appointments as separate instructions.' },
    { section: 'Definitions and additional clauses', note: 'Follow cross-references rather than reading the fill-in sections alone.' },
  ] },
  { id: 'wi-basic', title: 'Wisconsin basic will', jurisdiction: 'Wisconsin', issuer: 'Wisconsin Legislature', version: 'Wis. Stat. §853.55 · linked statutory text', checked: '2026-10-22', access: 'publisher-original', url: 'https://docs.legis.wisconsin.gov/document/statutes/853.55', relatedUrl: 'https://wilawlibrary.gov/topics/estate/wills.php', relatedLabel: 'State Law Library · form and PDF links', focus: [
    { section: 'Article 2 · Disposition', note: 'Compare household property, specific gifts and remaining property.' },
    { section: 'Article 3 · Nominations', note: 'Identify the nomination order and any separate bond choice.' },
    { section: 'Referenced clauses', note: 'Follow the definitions and mandatory-clause references in the form.' },
  ] },
  { id: 'wi-trust', title: 'Wisconsin basic will with trust', jurisdiction: 'Wisconsin', issuer: 'Wisconsin Legislature', version: 'Wis. Stat. §853.56 · linked statutory text', checked: '2026-10-22', access: 'publisher-original', url: 'https://docs.legis.wisconsin.gov/document/statutes/853.56', relatedUrl: 'https://wilawlibrary.gov/topics/estate/wills.php', relatedLabel: 'State Law Library · form and PDF links', focus: [
    { section: 'Property disposition and trust terms', note: 'Compare an outright gift with property managed under trust terms.' },
    { section: 'Article 3 · Representative, trustee, guardian', note: 'Identify each job and its successor independently.' },
    { section: 'Definitions and mandatory clauses', note: 'Read the complete linked text, including its incorporated provisions.' },
  ] },
]

export interface ClauseVariant {
  title: string
  text: string
  why: string
  watch: string
  origin: 'Original teaching variant'
  references: { precedentId: string; location: string }[]
}
export interface ClauseTopic {
  id: string
  title: string
  question: string
  variants: ClauseVariant[]
  exercise: string
  checkpoints: string[]
}
const teaching = (title: string, text: string, why: string, watch: string, precedentId: string, location: string): ClauseVariant => ({
  title, text, why, watch, origin: 'Original teaching variant', references: [{ precedentId, location }],
})

export const CLAUSE_TOPICS: ClauseTopic[] = [
  { id: 'identity', title: 'Declarations and family', question: 'Which facts should be stated, and which need to be confirmed first?', variants: [
    teaching('Identify the instrument', 'I, [full name], make this my Last Will and Testament.', 'Identifies the maker and instrument directly.', 'Confirm the name used throughout the document.', 'mi-statutory', 'Article 1'),
    teaching('Express revocation', 'I revoke my earlier wills and codicils.', 'Addresses earlier testamentary instruments expressly.', 'Ask whether any existing instrument is intended to remain in effect.', 'me-statutory', 'Article 1'),
    teaching('Name a spouse', 'I am married to [full name], referred to in this Will as my spouse.', 'Defines a recurring reference by name.', 'Confirm the relationship and update dependent provisions if it changes.', 'tx-married-no-children', 'Section 1'),
    teaching('Identify children', 'My children are [names]. References to my children also include any child later born to or adopted by me.', 'Makes a drafting choice about the class and later additions visible.', 'Check every use of children and descendants against the client’s instructions.', 'mi-statutory', 'Article 1 and definitions'),
  ], exercise: 'A client gives you a prior will, says they are separated but still married, and has one adopted child. Adapt the opening and family definitions; note which earlier documents and relationships you would confirm.', checkpoints: ['Distinguish separation from the reported legal marriage.', 'Identify the child and decide how later-born or adopted children are treated.', 'Confirm which earlier testamentary instruments should be revoked.'] },
  { id: 'gifts', title: 'Specific gifts', question: 'What property is given, to whom, and what happens if the gift cannot take effect?', variants: [
    teaching('Identified item', 'I give my [item described by identifying details] to [recipient’s full name].', 'Connects a particular asset to a named recipient.', 'Ask about ownership and what happens if the asset is no longer owned.', 'tx-single-no-children', 'Section 3'),
    teaching('Cash amount', 'I give [amount in words and figures] to [recipient’s full name].', 'States an amount rather than identifying a particular asset.', 'Check available estate funds and the intended priority if gifts cannot all be paid.', 'me-statutory', 'Article 2'),
    teaching('Named alternate', 'I give my [identified item] to [A] if [A] survives me by 30 days; otherwise to [B] on the same condition. If neither qualifies, the item falls into my residue.', 'Makes both recipient failure and the final route express.', 'Apply the same survival standard consistently.', 'tx-single-children', 'Sections 3 and 7'),
    teaching('Charitable recipient', 'I give [amount] to [confirmed legal name and identifying details of charity].', 'Calls for an identified entity rather than an informal nickname.', 'Confirm entity identity and the client’s intended alternate if it no longer operates.', 'me-statutory', 'Article 2.3'),
  ], exercise: 'A client wants a watch to go to a niece, then a nephew if the niece does not survive by 30 days. The client sold the watch last month and now owns a replacement. Draft the gift and record the ownership and substitution questions you must resolve.', checkpoints: ['Resolve whether the gift means the original watch, replacement, or a value.', 'Use the named alternate and consistent survival condition.', 'Specify the route if neither recipient qualifies.'] },
  { id: 'residue', title: 'Residue and final backups', question: 'Where does everything remaining go under each possible sequence of deaths?', variants: [
    teaching('One recipient', 'I give the residue of my estate to [A] if [A] survives me by 30 days; otherwise to [B] on the same condition.', 'Adds a backup to a single-recipient disposition.', 'Determine the final destination if both fail to qualify.', 'tx-married-no-children', 'Section 2'),
    teaching('Named shares', 'I give my residue 60% to [A] and 40% to [B], provided each survives me by 30 days. If only one qualifies, that person takes all my residue.', 'Shows percentages and the sole-survivor branch.', 'Add the client’s final backup if neither qualifies.', 'me-statutory', 'Article 2.4'),
    teaching('Descendant branch', 'I give my residue to my children in equal shares. The descendants of a deceased child take that child’s share by representation.', 'Uses a family branch instead of reallocating everything to surviving children.', 'Define representation and plan management if a taker may be a minor.', 'me-statutory', 'Article 2.4, option A'),
    teaching('Final charitable destination', 'If no recipient qualifies under the preceding residue gifts, I give my residue to [confirmed charity identity].', 'Expressly covers the final failure scenario.', 'Confirm the charity and whether any further alternate is intended.', 'tx-single-no-children', 'Section 2'),
  ], exercise: 'The client first requests 60% to a friend and 40% to a sibling. They then say a deceased recipient’s children should take that recipient’s share, rather than the surviving recipient taking everything. Adapt the named-share variant and add a final backup.', checkpoints: ['Replace the all-to-survivor branch with the requested descendant branch.', 'Cover a deceased recipient who leaves no qualifying descendants.', 'Keep percentages at 100%, define survival, and consider minor recipients.'] },
  { id: 'executor', title: 'Executor succession', question: 'Who is nominated, when does an alternate serve, and which roles remain separate?', variants: [
    teaching('Single nominee', 'I nominate [A] as executor of my estate.', 'Records the first choice with a defined administrative role.', 'Ask who should serve if that person cannot act.', 'tx-single-no-children', 'Section 4'),
    teaching('First and successor', 'I nominate [A] as executor. If [A] cannot or will not serve, or ceases to serve, I nominate [B] as successor.', 'Names an alternate and a trigger for succession.', 'Confirm full identities and willingness to act.', 'tx-married-children', 'Section 4'),
    teaching('Ordered alternatives', 'I nominate [A], then [B], then [C], in that order, to serve as executor if the preceding nominee does not serve or ceases to serve.', 'Makes a longer sequence explicit.', 'Check that the order matches the client’s priorities.', 'me-statutory', 'Article 3.3'),
    teaching('Separate trustee appointment', 'I nominate [A] as executor and [B] as trustee of the trust created in Article [number], with successors specified for each role.', 'Keeps estate administration and continuing trust management distinct.', 'Complete the trust terms and each succession path rather than relying on a job title alone.', 'wi-trust', 'Article 3'),
  ], exercise: 'The first executor has declined. The client wants a sibling to administer the estate but a professional to manage a continuing trust. Adapt the appointments and add a successor for each role.', checkpoints: ['Remove the declined nomination and state the new sequence.', 'Separate executor duties from trustee duties.', 'Cross-reference the actual trust terms and name successors independently.'] },
  { id: 'guardians', title: 'Guardians and property management', question: 'Who cares for a child, and who manages that child’s inheritance?', variants: [
    teaching('Guardian nomination', 'I nominate [A] as guardian of the person of any child of mine who needs such a guardian.', 'Addresses personal care by naming a proposed guardian.', 'Address inheritance management separately.', 'tx-single-children', 'Section 6'),
    teaching('Successor guardian', 'If [A] cannot or will not serve as guardian, I nominate [B] as successor guardian.', 'Provides an alternative for the same role.', 'Confirm both nominees and the client’s intended order.', 'tx-married-children', 'Section 6'),
    teaching('Distinct property nominee', 'I nominate [A] for personal guardianship and [B] for the separately defined role of managing a minor child’s property.', 'Makes the distinction between care and property decisions visible.', 'Replace the role description with the chosen jurisdiction’s mechanism and complete its terms.', 'me-statutory', 'Articles 3.1–3.2'),
    teaching('Guardian and trustee', 'I nominate [A] as guardian of the person. The trustee named in Article [number] shall manage property held under that article’s trust terms.', 'Separates a personal nomination from the management of trust assets.', 'Draft the trust, distribution standard and end point in the referenced article.', 'wi-trust', 'Trust provisions and Article 3'),
  ], exercise: 'A client wants a sister to raise a child and a brother to manage the child’s inheritance. Compare the separate-role variants, choose the intended management mechanism, and list the terms still needed.', checkpoints: ['Do not treat a personal guardian nomination as a complete property-management plan.', 'Identify the proposed manager, successor and governing mechanism.', 'Address use of funds, distribution timing and what happens if the child dies.'] },
  { id: 'survival', title: 'Survivorship and consistency', question: 'Where should the survival condition apply, and how does it affect the fallback gifts?', variants: [
    teaching('Global condition', 'A beneficiary must survive me by 30 days to take a gift under this Will, except where a provision expressly states otherwise.', 'Places a common condition in one definition.', 'Check that every gift and exception works with it.', 'tx-single-children', 'Section 7'),
    teaching('Gift-specific condition', 'I give [property] to [A] if [A] survives me by 30 days; otherwise this gift passes to [B] subject to the same condition.', 'Puts the condition next to a particular gift.', 'Check other gifts for unintended differences.', 'tx-married-no-children', 'Sections 2, 3 and 6'),
    teaching('Express alternate route', 'If [A] does not satisfy the survival condition, [B] takes this gift if [B] satisfies that condition. If neither qualifies, the gift becomes part of my residue.', 'Carries the condition through both alternatives.', 'Trace the residue provision after the item reaches it.', 'tx-single-no-children', 'Sections 2, 3 and 6'),
    teaching('Explicit exception', 'The 30-day survival condition does not apply to the gift in Article [number]; that article states its own condition and alternate recipient.', 'Makes a deliberate difference visible by cross-reference.', 'Confirm the reason for the exception and resolve any conflicting language.', 'tx-married-children', 'Sections 3 and 7'),
  ], exercise: 'One article requires 30-day survival; another says only “if living,” and the backup gift uses no condition. Revise the provisions to follow one instruction, then trace a death on day 10 and a death on day 40.', checkpoints: ['Choose and consistently apply the client’s intended condition.', 'Apply it to the backup recipient as well as the first.', 'Trace the final destination if all named recipients fail.'] },
]
