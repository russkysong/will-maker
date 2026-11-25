import caslon400 from '../fonts/libre-caslon-text-400-latin.woff2?url'
import caslon400x from '../fonts/libre-caslon-text-400-latin-ext.woff2?url'
import caslonItalic from '../fonts/libre-caslon-text-400-italic-latin.woff2?url'
import caslonItalicX from '../fonts/libre-caslon-text-400-italic-latin-ext.woff2?url'
import caslon700 from '../fonts/libre-caslon-text-700-latin.woff2?url'
import caslon700x from '../fonts/libre-caslon-text-700-latin-ext.woff2?url'
import publicSans from '../fonts/public-sans-latin.woff2?url'
import publicSansX from '../fonts/public-sans-latin-ext.woff2?url'

const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
const LATIN_EXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF'

function face(family: string, url: string, range: string, weight: string, style = 'normal') {
  const src = new URL(url, location.href).href
  return `@font-face{font-family:"${family}";font-style:${style};font-weight:${weight};font-display:swap;src:url("${src}") format("woff2");unicode-range:${range}}`
}

/** One source of @font-face rules for the app and the same-origin document frame. */
export function fontFaceCss() {
  return [
    face('Libre Caslon Text', caslon400, LATIN, '400'),
    face('Libre Caslon Text', caslon400x, LATIN_EXT, '400'),
    face('Libre Caslon Text', caslonItalic, LATIN, '400', 'italic'),
    face('Libre Caslon Text', caslonItalicX, LATIN_EXT, '400', 'italic'),
    face('Libre Caslon Text', caslon700, LATIN, '700'),
    face('Libre Caslon Text', caslon700x, LATIN_EXT, '700'),
    face('Public Sans', publicSans, LATIN, '100 900'),
    face('Public Sans', publicSansX, LATIN_EXT, '100 900'),
  ].join('\n')
}

export function installAppFonts() {
  if (document.getElementById('app-fonts')) return
  const style = document.createElement('style')
  style.id = 'app-fonts'
  style.textContent = fontFaceCss()
  document.head.appendChild(style)
}
