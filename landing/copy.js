// Load shared agent instructions into the landing <pre>, then DualDraft-style copy.
async function loadInstructions() {
  const pre = document.getElementById('agent-instructions')
  if (!pre) return
  try {
    const res = await fetch('./agent-instructions.txt', { cache: 'no-cache' })
    if (!res.ok) throw new Error(String(res.status))
    pre.textContent = await res.text()
  } catch {
    pre.textContent =
      'Could not load agent-instructions.txt. Open /app/ → Agent tab, or copy from the repository shared/agent-instructions.txt.'
  }
}

document.querySelectorAll('.skillcard-copy').forEach((button) => {
  button.addEventListener('click', async () => {
    const card = button.closest('.skillcard')
    const pre = card?.querySelector('pre')
    const status = card?.querySelector('[role="status"]')
    if (!pre || !status) return
    clearTimeout(button._copyTimer)
    try {
      await navigator.clipboard.writeText(pre.textContent || '')
      button.textContent = 'Copied ✓'
      status.textContent = 'Ready to paste into your AI agent.'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(pre)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      pre.focus()
      status.textContent = 'Instructions selected. Press Ctrl+C or ⌘C to copy.'
    }
    button._copyTimer = setTimeout(() => {
      button.textContent = 'Copy instructions'
    }, 2400)
  })
})

void loadInstructions()
