import type { LicenseOptions, SaasOptions } from '../contracts/commercial'
import { renderLicenseHtml, renderSaasHtml } from '../contracts/commercial'
import type { NdaOptions } from '../contracts/nda'
import { renderNdaHtml } from '../contracts/nda'
import type { OneWayOptions } from '../contracts/oneway'
import { renderOneWayHtml } from '../contracts/oneway'
import type { PrenupOptions } from '../contracts/prenup'
import { renderPrenupHtml } from '../contracts/prenup'
import type { ServicesOptions } from '../contracts/schema'
import { renderServicesHtml } from '../contracts/renderServices'
import type { WillOptions } from '../packs/schema'
import { renderSigningGuideHtml, renderWillHtml } from './renderWill'

type DocumentBlock = {
  kind: 'h1' | 'h2' | 'p' | 'li'
  text: string
  marker?: string
  muted: boolean
  warning: boolean
}

// shortcut: handles renderer h1/h2/p/li markup only; extend when the renderer adds other block types.
export function htmlToDocumentBlocks(html: string): DocumentBlock[] {
  const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: '\u00a0', '#39': "'" }
  const lists: { tag: string; count: number }[] = []
  const blocks: DocumentBlock[] = []
  const tokens = /<\/?(ol|ul)\b[^>]*>|<(h1|h2|p|li)\b([^>]*)>([\s\S]*?)<\/\2>/g
  for (const match of html.matchAll(tokens)) {
    if (match[1]) {
      if (match[0].startsWith('</')) lists.pop()
      else lists.push({ tag: match[1], count: 0 })
      continue
    }
    const text = match[4].split(/<br\s*\/?\s*>/i).map((line) => line
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (_, entity: string) => entities[entity]),
    ).join('\n')
    const list = lists.at(-1)
    blocks.push({
      kind: match[2] as DocumentBlock['kind'],
      text,
      marker: match[2] === 'li' ? list?.tag === 'ol' ? `${++list.count}.` : '•' : undefined,
      muted: /\b(?:muted|will-kicker)\b/.test(match[3]),
      warning: /\bwarn-inline\b/.test(match[3]),
    })
  }
  return blocks
}

async function paragraphsFromHtml(html: string, newPage = false) {
  const { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun } = await import('docx')
  const paragraphs = htmlToDocumentBlocks(html).map((block, index) => {
    const title = block.kind === 'h1'
    const heading = title || block.kind === 'h2'
    const signature = /^_{5}/.test(block.text)
    return new Paragraph({
      heading: title ? HeadingLevel.TITLE : heading ? HeadingLevel.HEADING_1 : undefined,
      alignment: title ? AlignmentType.CENTER : undefined,
      pageBreakBefore: newPage && index === 0,
      keepNext: heading || signature,
      keepLines: true,
      spacing: { before: heading || signature ? 280 : 0, after: title ? 280 : 120, line: 300 },
      indent: block.marker ? { left: 360, hanging: 360 } : undefined,
      children: block.text.split('\n').map((text, line) => new TextRun({
        text: `${line === 0 && block.marker ? `${block.marker} ` : ''}${text}`,
        break: line ? 1 : undefined,
        bold: heading,
        size: title ? 30 : heading ? 24 : block.muted ? 20 : 24,
        color: block.warning ? '9A3412' : block.muted ? '555555' : '1A1A1A',
      })),
    })
  })
  return { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun, paragraphs }
}

function pageSection(children: Awaited<ReturnType<typeof paragraphsFromHtml>>['paragraphs']) {
  return {
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    children,
  }
}

export async function exportWillDocx(opts: WillOptions, includeGuide = false): Promise<Blob> {
  const { Document, Packer, paragraphs } = await paragraphsFromHtml(renderWillHtml(opts))
  const guide = includeGuide ? (await paragraphsFromHtml(renderSigningGuideHtml(opts), true)).paragraphs : []
  const document = new Document({
    title: `Last Will and Testament — ${opts.testatorFullName.trim() || 'untitled'}`,
    styles: { default: { document: { run: { font: 'Georgia', size: 24 } } } },
    sections: [pageSection([...paragraphs, ...guide])],
  })
  return Packer.toBlob(document)
}

export async function exportNdaDocx(opts: NdaOptions): Promise<Blob> {
  const { Document, Packer, paragraphs } = await paragraphsFromHtml(renderNdaHtml(opts))
  const document = new Document({
    title: `Mutual Nondisclosure Agreement — ${opts.partyAName.trim() || opts.partyBName.trim() || 'untitled'}`,
    styles: { default: { document: { run: { font: 'Georgia', size: 24 } } } },
    sections: [pageSection(paragraphs)],
  })
  return Packer.toBlob(document)
}

export async function exportServicesDocx(opts: ServicesOptions): Promise<Blob> {
  const { Document, Packer, paragraphs } = await paragraphsFromHtml(renderServicesHtml(opts))
  const document = new Document({
    title: `Professional Services Agreement — ${opts.providerName.trim() || opts.clientName.trim() || 'untitled'}`,
    styles: { default: { document: { run: { font: 'Georgia', size: 24 } } } },
    sections: [pageSection(paragraphs)],
  })
  return Packer.toBlob(document)
}

async function exportAgreementDocx(html: string, title: string): Promise<Blob> {
  const { Document, Packer, paragraphs } = await paragraphsFromHtml(html)
  const document = new Document({
    title,
    styles: { default: { document: { run: { font: 'Georgia', size: 24 } } } },
    sections: [pageSection(paragraphs)],
  })
  return Packer.toBlob(document)
}

export function exportSaasDocx(opts: SaasOptions): Promise<Blob> {
  const name = opts.providerName.trim() || opts.customerName.trim() || 'untitled'
  return exportAgreementDocx(renderSaasHtml(opts), `Cloud Service Agreement — ${name}`)
}

export function exportLicenseDocx(opts: LicenseOptions): Promise<Blob> {
  const name = opts.providerName.trim() || opts.customerName.trim() || 'untitled'
  return exportAgreementDocx(renderLicenseHtml(opts), `Software License — ${name}`)
}

export function exportOneWayDocx(opts: OneWayOptions): Promise<Blob> {
  const name = opts.discloserName.trim() || opts.recipientName.trim() || 'untitled'
  return exportAgreementDocx(renderOneWayHtml(opts), `One-way Nondisclosure Agreement — ${name}`)
}

export function exportPrenupDocx(opts: PrenupOptions): Promise<Blob> {
  const name = opts.partyAName.trim() || opts.partyBName.trim() || 'untitled'
  return exportAgreementDocx(renderPrenupHtml(opts), `Premarital Agreement — ${name}`)
}

export function safeFilename(name: string): string {
  const filename = name.trim().replace(/[^\p{L}\p{N}._-]+/gu, '-').replace(/^[.-]+|[.-]+$/g, '').slice(0, 100).replace(/[.-]+$/g, '')
  if (!filename) return 'untitled'
  return /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(filename) ? `_${filename}` : filename
}

export function downloadFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  try {
    link.click()
  } finally {
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
