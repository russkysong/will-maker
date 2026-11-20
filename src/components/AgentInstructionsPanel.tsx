import { useState } from 'react'
import { AGENT_INSTRUCTIONS_TITLE, WILL_MAKER_AGENT_INSTRUCTIONS } from '../agent/instructions'

export function AgentInstructionsPanel() {
  const [status, setStatus] = useState('')
  async function copyInstructions() {
    try {
      await navigator.clipboard.writeText(WILL_MAKER_AGENT_INSTRUCTIONS)
      setStatus('Copied. Paste into ChatGPT Project / Custom GPT instructions, Claude Project, or Cursor rules.')
    } catch {
      setStatus('Clipboard blocked — select the block below and copy manually.')
    }
  }

  return (
    <div className="agent-panel">
      <div className="steps">
        <div className="step">
          <span className="sn">1</span>
          <p>
            <b>Open your AI</b> — ChatGPT custom GPT / Project, Claude Project, or Cursor chat. Same instructions work
            across tools.
          </p>
        </div>
        <div className="step">
          <span className="sn">2</span>
          <p>
            <b>Copy and paste the instructions</b> into custom / project instructions, then save.
          </p>
        </div>
        <div className="step">
          <span className="sn">3</span>
          <p>
            <b>Draft with your model</b> — drop facts and ask for articles, closing pages, JSON options, or a Detector-style
            review.
          </p>
        </div>
        <p className="ways-tie">
          Copy the whole block. It includes the article stack, VA/UPC closing rules, contest hygiene, and review checklist
          your agent needs.
        </p>
      </div>

      <div className="skillcard">
        <div className="skillcard-bar">
          <span className="skillcard-name">{AGENT_INSTRUCTIONS_TITLE}</span>
          <button className="skillcard-copy" type="button" onClick={() => void copyInstructions()}>
            Copy instructions
          </button>
        </div>
        {status ? (
          <p className="copy-status" role="status" aria-live="polite">
            {status}
          </p>
        ) : null}
        <pre id="agent-instructions" tabIndex={0} aria-label={AGENT_INSTRUCTIONS_TITLE}>
          {WILL_MAKER_AGENT_INSTRUCTIONS}
        </pre>
      </div>


    </div>
  )
}
