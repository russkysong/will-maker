import { useEffect, useRef } from 'react'
import { DEPARTURE_CSS } from '../contracts/standardTerms'
import { fontFaceCss } from './fonts'

const SHEET_CSS = `
html{background:#fdfcf8}
body{--rule:3rem;margin:0;padding:3.25rem 3rem 4rem calc(var(--rule) + 1.6rem);font-family:"Libre Caslon Text",Georgia,serif;font-size:16px;line-height:1.7;color:#1b1a17;overflow-wrap:break-word;
  background:linear-gradient(90deg,transparent var(--rule),rgba(122,31,34,.55) var(--rule),rgba(122,31,34,.55) calc(var(--rule) + 1px),transparent calc(var(--rule) + 1px),transparent calc(var(--rule) + 4px),rgba(122,31,34,.55) calc(var(--rule) + 4px),rgba(122,31,34,.55) calc(var(--rule) + 5px),transparent calc(var(--rule) + 5px)) #fdfcf8;
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;font-kerning:normal}
::selection{background:#ead9c7;color:#1b1a17}
h1{text-align:center;font-size:1.5rem;font-weight:700;line-height:1.3;letter-spacing:-.005em;margin:.5rem 0 1.75rem;text-wrap:balance}
h2{font-size:1rem;font-weight:700;margin:2rem 0 .6rem;padding-bottom:.25rem;border-bottom:1px solid rgba(27,26,23,.16);letter-spacing:.01em}
h3{font-size:.95rem;margin:1.4rem 0 .4rem}
p,li{margin:0 0 .85rem}
.will-kicker,.muted{color:#5b574e;font-size:.8rem;font-style:italic}
.will-kicker{text-align:center;margin:-1rem 0 2rem}
.nowrap{white-space:nowrap}
.sig-line{margin:1.3rem 0}
.warn-inline{color:#7a1f22;font-size:.85rem}
.validation-banner{display:none}
.wm-blank{background:rgba(122,31,34,.07);color:#7a1f22;border-bottom:1px dashed rgba(122,31,34,.5);padding:0 .15em;border-radius:2px}
.wm-linked{cursor:pointer;transition:color .15s ease}
.wm-linked:hover{color:#7a1f22}
.wm-linked:hover::after{content:" \\2192  edit";font-family:"Public Sans",system-ui,sans-serif;font-weight:500;font-size:.7rem;letter-spacing:.02em;color:#7a1f22}
.wm-blank.wm-linked:hover::after{content:none}
.wm-changed{animation:wm-ink 1.8s cubic-bezier(.16,1,.3,1)}
@keyframes wm-ink{0%{background-color:rgba(196,152,62,.32)}100%{background-color:transparent}}
@media (prefers-reduced-motion:reduce){.wm-changed{animation:none}}
@media (max-width:640px){body{--rule:2.1rem;padding:2.5rem 1.75rem 3rem calc(var(--rule) + 1.2rem)}}
@media (max-width:440px){body{--rule:1.9rem;padding:2rem 1.1rem 2.5rem calc(var(--rule) + 0.9rem);font-size:15px}}
`

const BLOCKS = 'h1,h2,h3,p,li,td,.sig-line'
const BLANK = /\[([^\]<>\n]{2,80})\]/g

interface Props {
  html: string
  title: string
  /** Resets change-highlighting when the underlying document is swapped (new kind or matter). */
  docKey: string
  onSection?: (heading: string | null) => void
  /** Vertical position of the title and each heading, in sheet pixels, for anchoring margin notes. */
  onAnchors?: (anchors: SheetAnchor[]) => void
}

export interface SheetAnchor { heading: string | null; top: number }

/**
 * The live document, drawn on a same-origin sheet so it can be read and annotated from the app.
 * The frame runs no scripts; the app writes the renderer's HTML into it without reloading,
 * which keeps the scroll position while answers change.
 */
export function DocumentSheet({ html, title, docKey, onSection, onAnchors }: Props) {
  const frame = useRef<HTMLIFrameElement>(null)
  const previous = useRef<{ key: string; texts: Set<string> } | null>(null)
  const sectionRef = useRef(onSection)
  const anchorsRef = useRef(onAnchors)
  useEffect(() => { sectionRef.current = onSection; anchorsRef.current = onAnchors }, [onSection, onAnchors])

  useEffect(() => {
    const iframe = frame.current
    if (!iframe) return
    let observer: ResizeObserver | undefined
    let cancelled = false

    const paint = () => {
      const doc = iframe.contentDocument
      if (!doc || cancelled) return
      if (!doc.getElementById('wm-sheet-style')) {
        doc.open()
        doc.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style id="wm-sheet-style">${fontFaceCss()}${SHEET_CSS}${DEPARTURE_CSS}</style></head><body></body></html>`)
        doc.close()
        doc.addEventListener('click', (event) => {
          const target = event.target as HTMLElement | null
          const linked = target?.closest<HTMLElement>('.wm-linked')
          if (!linked) return
          sectionRef.current?.(linked.dataset.heading ?? null)
        })
      }
      doc.body.innerHTML = html.replace(BLANK, '<span class="wm-blank">[$1]</span>')

      let heading: string | null = null
      doc.body.querySelectorAll<HTMLElement>('h2, h3, .wm-blank').forEach((el) => {
        if (el.matches('h2, h3')) heading = el.textContent || ''
        el.classList.add('wm-linked')
        el.dataset.heading = el.matches('h2, h3') ? el.textContent || '' : heading ?? ''
        if (el.matches('h2, h3')) el.title = 'Edit the answers behind this article'
      })

      const blocks = Array.from(doc.body.querySelectorAll<HTMLElement>(BLOCKS))
      const texts = new Set(blocks.map((b) => b.textContent?.trim() || ''))
      const prior = previous.current
      if (prior && prior.key === docKey) {
        for (const block of blocks) {
          const text = block.textContent?.trim() || ''
          if (text && !prior.texts.has(text) && !block.querySelector(BLOCKS)) block.classList.add('wm-changed')
        }
      }
      previous.current = { key: docKey, texts }

      let last = ''
      const fit = () => {
        iframe.style.height = `${doc.documentElement.scrollHeight}px`
        const anchors: SheetAnchor[] = Array.from(doc.body.querySelectorAll<HTMLElement>('h1, h2')).map((el) => ({
          heading: el.matches('h1') ? null : el.textContent || '',
          top: Math.round(el.getBoundingClientRect().top + (doc.defaultView?.scrollY || 0)),
        }))
        const sig = JSON.stringify(anchors)
        if (sig !== last) { last = sig; anchorsRef.current?.(anchors) }
      }
      fit()
      observer?.disconnect()
      observer = new ResizeObserver(fit)
      observer.observe(doc.body)
      void doc.fonts?.ready.then(fit)
    }

    if (iframe.contentDocument?.readyState === 'complete') paint()
    else iframe.addEventListener('load', paint, { once: true })
    return () => { cancelled = true; observer?.disconnect() }
  }, [html, docKey])

  return <iframe ref={frame} className="sheet-frame" title={title} sandbox="allow-same-origin" src="about:blank" />
}
