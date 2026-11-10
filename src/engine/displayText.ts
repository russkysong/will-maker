import { CLIENT_TODO_TEXT } from '../packs/clientTodoText'

/**
 * Readable display text for pack data shown in the UI and documents (QA round 2 note 1).
 * Researchy's todo texts are kept verbatim in pack.todos (tests compare them to the research files),
 * but a few use the schema word "null" for "not yet researched / not confirmed" (e.g. MS
 * "officerRequired null", NV "statutoryText left null"). Users should never see "null" or
 * "undefined", so every rendered open-item list goes through todoDisplayText.
 */
export function todoDisplayText(t: string): string {
  return t
    .replace(/`([\w.]+)`/g, '$1')
    .replace(/\bleft (?:null|undefined)\b/gi, 'left empty (not yet confirmed)')
    .replace(/\b(?:null|undefined)\b/gi, 'not yet confirmed')
}

/**
 * Open-item text for the current UI mode. Lawyer mode (and any item without a client entry) is exactly
 * todoDisplayText(t), so the full research note is unchanged. Consumer mode uses the plain-English client
 * string from CLIENT_TODO_TEXT when the state has one for this exact raw note (OH, DC).
 */
export function todoTextFor(code: string, t: string, uiMode?: 'lawyer' | 'consumer'): string {
  const client = uiMode === 'consumer' ? CLIENT_TODO_TEXT[code]?.[t] : undefined
  return client ?? todoDisplayText(t)
}

/**
 * Source/provenance tags that research attached to cite strings, e.g. "C.R.S. § 15-11-502 (Justia 2023
 * reproduction)" (CO, GA, IN, TN). Follow-up 3 (Head 2026-10-08): the data keeps them (they record where the
 * text was read), but user-visible cite text never shows them. Only these tags are stripped; parentheticals
 * that are part of a citation ("(2023 Sess. Laws ch. 104)", "(2020 EO savings clause only)") stay.
 */
export const CITE_PROVENANCE_TAG = /\s*\((?:Justia(?: \d{4})?(?: Code)? reproduction|Justia(?: \d{4})?)\)/gi

/** Display text for a cite: the research cite without provenance tags (data unchanged). */
export function citeDisplayText(cite: string): string {
  return cite.replace(CITE_PROVENANCE_TAG, '').trim()
}

/** "a; b" display list of SourceCite-like objects. */
export function citeListText(cites: readonly { cite: string }[]): string {
  return cites.map((c) => citeDisplayText(c.cite)).join('; ')
}
