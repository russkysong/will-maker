import { useMemo, useState } from 'react'
import type { PackId } from '../packs/schema'
import { LAW_FAMILIES, LAW_MAP, type LawFamily } from '../wiki/lawMap'

export function LawWikiPanel({ packId }: { packId: PackId }) {
  const [q, setQ] = useState('')
  const [family, setFamily] = useState<LawFamily | 'all'>('all')

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return LAW_MAP.filter((e) => {
      if (!e.packs.includes('all') && !e.packs.includes(packId)) return false
      if (family !== 'all' && e.family !== family) return false
      if (!needle) return true
      return (
        e.cite.toLowerCase().includes(needle) ||
        e.title.toLowerCase().includes(needle) ||
        e.summary.toLowerCase().includes(needle) ||
        e.when.toLowerCase().includes(needle)
      )
    })
  }, [q, family, packId])

  return (
    <div className="wiki">
      <header className="wiki-head">
        <div>
          <p className="wiki-kicker">Law map</p>
          <h2>Statute &amp; doctrine wiki</h2>
          <p className="wiki-lede">
            Compact cites the wizard and Detector lean on. Hierarchy by type and space — open a primary source when you
            need the controlling text.
          </p>
        </div>
        <div className="wiki-filters">
          <input
            type="search"
            placeholder="Search cites, titles, when…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search law map"
          />
          <div className="wiki-family" role="group" aria-label="Filter by family">
            <button type="button" className={family === 'all' ? 'active' : ''} onClick={() => setFamily('all')}>
              All
            </button>
            {LAW_FAMILIES.filter((f) => LAW_MAP.some((e) => e.family === f.id && (e.packs.includes('all') || e.packs.includes(packId)))).map((f) => (
              <button
                key={f.id}
                type="button"
                className={family === f.id ? 'active' : ''}
                onClick={() => setFamily(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <p className="wiki-count">{rows.length} entries</p>

      <ul className="wiki-list">
        {rows.map((e) => (
          <li key={e.id} className={`wiki-card fam-${e.family}`}>
            <div className="wiki-card-top">
              <span className="wiki-cite">{e.cite}</span>
              <span className="wiki-when">{e.when}</span>
            </div>
            <h3>{e.title}</h3>
            <p>{e.summary}</p>
            <div className="wiki-card-foot">
              <span className="wiki-pack">{e.packs.join(' · ')}</span>
              {e.href ? (
                <a href={e.href} target="_blank" rel="noreferrer">
                  Open primary source ↗
                </a>
              ) : (
                <span className="wiki-muted">Doctrine / practice note</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
