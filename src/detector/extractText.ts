import { htmlToVisibleText, type ExtractResult } from './runDetector'

export const MAX_TEXT_LENGTH = 200_000
export const MAX_FILE_BYTES = 12 * 1024 * 1024
export const MAX_PDF_PAGES = 100

function finish(text: string, note: string): ExtractResult {
  if (!text.trim()) return { ok: false, error: 'No readable text found. For a scanned image, paste a transcription of the original.' }
  if (text.length > MAX_TEXT_LENGTH) return { ok: false, error: `Text exceeds the ${MAX_TEXT_LENGTH.toLocaleString()} character limit. Import a shorter document.` }
  for (const character of text) {
    const code = character.charCodeAt(0)
    if (code === 0xfffd || (code < 32 && ![9, 10, 13].includes(code))) return { ok: false, error: 'The file contains unreadable or binary text. Save it as UTF-8 text or import a PDF / DOCX.' }
  }
  return { ok: true, text, note }
}

export async function extractTextFromFile(file: File): Promise<ExtractResult> {
  if (!file.size) return { ok: false, error: 'The file is empty.' }
  if (file.size > MAX_FILE_BYTES) return { ok: false, error: 'File exceeds the 12 MB import limit.' }
  const extension = file.name.toLowerCase().split('.').at(-1)
  try {
    if (extension === 'pdf') {
      const bytes = new Uint8Array(await file.arrayBuffer())
      if (bytes.length < 32 || !new TextDecoder().decode(bytes.slice(0, 1024)).includes('%PDF-')) {
        return { ok: false, error: 'This file is not a readable PDF. Export it again or paste its text.' }
      }
      const [{ getDocument, GlobalWorkerOptions }, worker] = await Promise.all([
        import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
      ])
      GlobalWorkerOptions.workerSrc = worker.default
      const task = getDocument({ data: bytes })
      try {
        const pdf = await task.promise
        if (pdf.numPages > MAX_PDF_PAGES) return { ok: false, error: 'PDF exceeds the 100 page import limit.' }
        const pages: string[] = []
        let length = 0
        for (let n = 1; n <= pdf.numPages; n++) {
          const page = await pdf.getPage(n)
          const content = await page.getTextContent()
          const text = content.items.map(item => 'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('').trim()
          pages.push(text)
          length += text.length
          page.cleanup()
          if (length > MAX_TEXT_LENGTH) return { ok: false, error: 'Extracted PDF text exceeds the 200,000 character limit.' }
        }
        return finish(pages.join('\n\n'), `Extracted ${pdf.numPages} PDF page(s). Check reading order, names, amounts, and signatures below before running.`)
      } finally { await task.destroy() }
    }
    if (extension === 'docx') {
      const arrayBuffer = await file.arrayBuffer()
      const header = new Uint8Array(arrayBuffer, 0, Math.min(4, arrayBuffer.byteLength))
      if (header[0] !== 0x50 || header[1] !== 0x4b) return { ok: false, error: 'This file is not a readable DOCX. Save it again as .docx or paste its text.' }
      const archiveError = checkDocxArchive(arrayBuffer)
      if (archiveError) return { ok: false, error: archiveError }
      const mammoth = await import('mammoth')
      const result = await mammoth.extractRawText({ arrayBuffer })
      return finish(result.value, 'Extracted DOCX paragraph text. Check tables, names, amounts, and signature blocks below before running.')
    }
    if (!['txt', 'md', 'html', 'htm'].includes(extension || '') && file.name.includes('.')) {
      return { ok: false, error: 'Unsupported file type. Use PDF, DOCX, TXT, Markdown, or HTML. Save legacy .doc files as .docx first.' }
    }
    const raw = await file.text()
    return finish(extension === 'html' || extension === 'htm' ? htmlToVisibleText(raw) : raw,
      `Imported ${file.name}. Check the extracted text below before running.`)
  } catch (error) {
    return { ok: false, error: `Could not extract this file: ${error instanceof Error ? error.message : 'unreadable document'}. Paste a transcription or export the file again.` }
  }
}

// Bound declared ZIP expansion before Mammoth decompresses document members.
function checkDocxArchive(buffer: ArrayBuffer): string | null {
  const view = new DataView(buffer)
  let end = view.byteLength - 22
  const earliest = Math.max(0, end - 65535)
  while (end >= earliest && view.getUint32(end, true) !== 0x06054b50) end--
  if (end < earliest) return 'DOCX archive is incomplete or unreadable.'
  const count = view.getUint16(end + 10, true)
  let offset = view.getUint32(end + 16, true)
  if (count > 1000 || count === 0xffff) return 'DOCX exceeds the 1,000 archive member limit.'
  if (view.getUint16(end + 4, true) || view.getUint16(end + 6, true)) return 'Multipart DOCX archives are not supported.'
  let expanded = 0
  for (let n = 0; n < count; n++) {
    if (offset + 46 > end || view.getUint32(offset, true) !== 0x02014b50) return 'DOCX archive directory is malformed.'
    expanded += view.getUint32(offset + 24, true)
    if (expanded > 30 * 1024 * 1024) return 'DOCX expanded contents exceed the 30 MB import limit.'
    offset += 46 + view.getUint16(offset + 28, true) + view.getUint16(offset + 30, true) + view.getUint16(offset + 32, true)
  }
  return offset > end ? 'DOCX archive directory is malformed.' : null
}
