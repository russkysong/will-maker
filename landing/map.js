async function loadLawMap() {
  const root = document.getElementById('landing-law-map')
  if (!root) return
  try {
    const res = await fetch('./law-map.json', { cache: 'no-cache' })
    const rows = await res.json()
    root.innerHTML = rows
      .map(
        (e) => `<article class="wiki-row">
        <div>
          <div class="wiki-cite">${e.cite}</div>
          <div class="wiki-title">${e.title}</div>
        </div>
        <p class="wiki-sum">${e.summary}${e.href ? ` <a href="${e.href}" target="_blank" rel="noreferrer">Source ↗</a>` : ''}</p>
        <div class="wiki-when">${e.when}</div>
      </article>`,
      )
      .join('')
  } catch {
    root.innerHTML = '<p class="wiki-sum">Law map failed to load. Open the app Law map tab.</p>'
  }
}
void loadLawMap()
