import text from '../../shared/agent-instructions.txt?raw'

/** Pasteable system instructions for ChatGPT / Cursor / other AI agents (DualDraft-style BYO-AI path). */
export const WILL_MAKER_AGENT_INSTRUCTIONS = text.trimEnd() + '\n'

export const AGENT_INSTRUCTIONS_TITLE = 'Contract Drafter · agent instructions'
