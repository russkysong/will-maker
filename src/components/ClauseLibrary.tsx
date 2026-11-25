import { useState } from 'react'
import { getPack } from '../packs'
import type { LibraryClause } from '../packs/schema'

interface Props {
  clauses: LibraryClause[]
  packId: LibraryClause['packId']
  onChange: (clauses: LibraryClause[]) => void
  onInsert: (clause: LibraryClause) => void
}

function frameworkLabel(packId: LibraryClause['packId']) {
  if (packId === 'general') return 'General'
  if (packId === 'services') return 'Services agreement'
  if (packId === 'nda') return 'Mutual nondisclosure agreement'
  if (packId === 'saas') return 'Cloud service agreement'
  if (packId === 'license') return 'Software license'
  if (packId === 'oneway') return 'One-way nondisclosure agreement'
  if (packId === 'prenup') return 'Premarital agreement'
  return getPack(packId).label
}
const blank = { title: '', text: '', source: '', version: '1', packId: 'general' as LibraryClause['packId'] }

export function ClauseLibrary({ clauses, packId, onChange, onInsert }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(blank)
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [allFrameworks, setAllFrameworks] = useState(false)
  const filtered = clauses.filter((clause) => (allFrameworks || clause.packId === 'general' || clause.packId === packId)
    && `${clause.title} ${clause.text} ${clause.source}`.toLowerCase().includes(query.toLowerCase()))
  return <div className="library-workspace">
    <header><h2>Clause library</h2><p className="lede-sm">Keep provisions you reuse, along with their source and version. Insert a copy into the current draft.</p></header>
    <div className="library-grid">
      <section>
        <label className="field"><span>Search library</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Title, text, or source" /></label>
        <label className="check"><input type="checkbox" checked={allFrameworks} onChange={(e) => setAllFrameworks(e.target.checked)} />Show every framework</label>
        {filtered.length ? <ul className="library-list">{filtered.map((clause) => <li key={clause.id}>
          <h3>{clause.title}</h3><p className="muted">{frameworkLabel(clause.packId)} · v{clause.version} · {clause.updatedAt.slice(0, 10)}</p>
          {clause.source ? <p className="muted">Source: {clause.source}</p> : null}<p className="clause-text">{clause.text}</p>
          <div className="toolbar-actions">
            <button className="btn" disabled={clause.packId !== 'general' && clause.packId !== packId} onClick={() => { onInsert(clause); setMessage(`Inserted “${clause.title}” into the draft.`) }}>Insert into draft</button>
            <button className="btn ghost" onClick={() => { setEditingId(clause.id); setForm(clause); setMessage('') }}>Edit</button>
            <button className="btn ghost" onClick={() => { if (window.confirm(`Remove “${clause.title}” from the library? Copies already in drafts are kept.`)) { onChange(clauses.filter((c) => c.id !== clause.id)); if (editingId === clause.id) { setEditingId(null); setForm(blank) } } }}>Remove</button>
          </div>
        </li>)}</ul> : <p className="review-empty">{clauses.length ? 'No clauses match this search and framework.' : 'Your library is empty. Add your first reusable provision.'}</p>}
      </section>
      <form className="library-editor" onSubmit={(e) => {
        e.preventDefault()
        const entry: LibraryClause = { ...form, title: form.title.trim(), text: form.text.trim(), id: editingId || crypto.randomUUID(), updatedAt: new Date().toISOString() }
        onChange(editingId ? clauses.map((c) => c.id === editingId ? entry : c) : [...clauses, entry])
        setEditingId(null); setForm(blank); setMessage('Clause saved to library.')
      }}>
        <h3>{editingId ? 'Edit clause' : 'Add a clause'}</h3>
        <label className="field"><span>Clause title</span><input required maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label className="field"><span>Clause text</span><textarea required rows={8} maxLength={20000} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} /></label>
        <label className="field"><span>Source / reference</span><input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} /></label>
        <label className="field"><span>Version</span><input required maxLength={100} value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} /></label>
        <label className="field"><span>Framework</span><select value={form.packId} onChange={(e) => setForm({ ...form, packId: e.target.value as LibraryClause['packId'] })}><option value="general">General reusable clause</option><option value="services">Services agreement</option><option value="nda">Mutual nondisclosure agreement</option><option value="saas">Cloud service agreement</option><option value="license">Software license</option><option value="oneway">One-way nondisclosure agreement</option><option value="prenup">Premarital agreement</option><option value="us-upc-core">General · UPC structure</option><option value="us-va">Virginia only</option><option value="us-dc">Washington, D.C. only</option></select></label>
        <div className="toolbar-actions"><button className="btn" type="submit">Save clause</button>{editingId ? <button type="button" className="btn ghost" onClick={() => { setEditingId(null); setForm(blank) }}>Cancel edit</button> : null}</div>
      </form>
    </div>
    {message ? <p role="status" className="save-status">{message}</p> : null}
  </div>
}
