---
name: Contract Drafter
description: A lawyer's desk with the live document on it. Book serif on warm paper, near-black ink, oxblood only for problems.
colors:
  desk: "#e2e0d9"
  desk-deep: "#d6d3ca"
  paper: "#fdfcf8"
  leaf: "#f8f6f0"
  vellum: "#efece4"
  spine: "#1e1c19"
  spine-2: "#2a2723"
  spine-ink: "#ebe6da"
  spine-muted: "#a9a294"
  ink: "#1b1a17"
  muted: "#4f4b43"
  muted-2: "#6b665c"
  line: "rgba(27, 26, 23, 0.13)"
  line-strong: "rgba(27, 26, 23, 0.26)"
  oxblood: "#7a1f22"
  oxblood-hover: "#63171a"
  oxblood-soft: "rgba(122, 31, 34, 0.075)"
  oxblood-rule: "rgba(122, 31, 34, 0.55)"
  settled: "#2f5d46"
  selection: "#ead9c7"
typography:
  display:
    fontFamily: "Libre Caslon Text, Georgia, Times New Roman, serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Libre Caslon Text, Georgia, Times New Roman, serif"
    fontSize: "1.4rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Libre Caslon Text, Georgia, Times New Roman, serif"
    fontSize: "1.2rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.005em"
  document:
    fontFamily: "Libre Caslon Text, Georgia, serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.7
  gloss:
    fontFamily: "Libre Caslon Text, Georgia, serif"
    fontSize: "0.84rem"
    fontWeight: 400
    lineHeight: 1.42
  body:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  hair: "1px"
  sm: "3px"
  md: "4px"
  pill: "999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.5rem"
  2xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "0 0.9rem"
    height: "2.25rem"
    typography: "{typography.label}"
  button-primary-hover:
    backgroundColor: "#000000"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 0.9rem"
    height: "2.25rem"
  button-ghost-hover:
    backgroundColor: "rgba(27, 26, 23, 0.065)"
  button-finalize:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 0.9rem"
    height: "2.25rem"
  problem-count:
    backgroundColor: "{colors.oxblood}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    height: "1.25rem"
  input-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.65rem"
    height: "2.4rem"
  outline-item-current:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0.5rem"
  margin-mark:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.oxblood}"
    rounded: "{rounded.pill}"
    size: "1.35rem"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.hair}"
    typography: "{typography.document}"
    width: "44rem"
  menu-pop:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.35rem"
---

# Design System: Contract Drafter

## Overview

**Creative North Star: "Chambers"**

The document is the work. The app is a lawyer's desk with the live instrument lying on it: a stone-grey desk, a warm-white sheet ruled like pleading paper with an oxblood double margin, near-black ink, and a dark law-binding spine holding the outline. Everything that is not the sheet is furniture around the sheet. It is quiet, dense and exact, closer to a bound volume of statutes than to a software dashboard.

Colour carries meaning, not decoration. Ink does the work (primary actions, current state, focus). Oxblood is the red pencil: it appears only where something is missing, blank, counted or noted, and on the sheet's margin rule. When a draft is clean the oxblood disappears from the screen and a muted settled green says so in Caslon italic.

Type splits along the line between document and instrument. Libre Caslon Text sets the document, the brand, headings and every citation (in italic); Public Sans sets controls, labels and status. Corners are nearly square, rules are hairlines, and the only real depth is the soft shadow of paper lying on a desk.

**Key Characteristics:**
- Three-pane desk: binding spine (outline) | questions leaf | desk with the sheet and its margin glosses.
- Ink is the primary action colour; oxblood is reserved for problems.
- Caslon for the document and anything that reads as law; Public Sans for the machinery.
- 4px corners, 1px hairlines, one soft paper shadow.
- Margin notes are pencil glosses anchored level with the clause they concern.

## Colors

A warm, near-monochrome desk palette (stone, paper, ink, binding) with one red pencil.

### Primary
- **Bench Ink** (#1b1a17): body text, primary buttons, the pressed state of toggles, checkbox and radio accents, focus outlines (2px, 2px offset), input focus borders. The one action colour.

### Secondary
- **Oxblood Pencil** (#7a1f22): problem counts, blank fields on the sheet, margin notes and their "Answer in ..." links, numbered margin marks, Finalize's open-issue list heading, app error text. Hover deepens to #63171a; tint fills use oxblood-soft (7.5% alpha); the sheet's double margin rule uses oxblood-rule (55% alpha).

### Tertiary
- **Settled Green** (#2f5d46): only the "done" state: section check marks on a current outline row, "No open notes" and "Ready to export" lines. On the dark spine it lightens to #8fb39d.

### Neutral
- **Stone Desk** (#e2e0d9): page background and the desk behind the sheet. Desk Deep (#d6d3ca) is its shaded variant.
- **Sheet White** (#fdfcf8): the document sheet, inputs, dialogs, menus, the Finalize button in the bar.
- **Leaf** (#f8f6f0): the questions pane, hover fill on export options, empty Review input.
- **Vellum** (#efece4): citation blocks, disabled primary buttons, card headers.
- **Binding** (#1e1c19, #2a2723): the top bar and the outline spine. Text on it is Spine Ink (#ebe6da), secondary text Spine Muted (#a9a294).
- **Muted Ink** (#4f4b43) and **Faded Ink** (#6b665c): field tips, sub-labels, meta lines, placeholders.
- **Hairline** (13% ink) and **Strong Hairline** (26% ink): every rule and border.
- **Selection** (#ead9c7): text selection on app and sheet alike.

### Named Rules
**The Red Pencil Rule.** Oxblood marks a problem and nothing else: a count, a blank, a note, the margin rule. Never use it for a primary action, a brand accent, a selected state or a heading. If nothing is wrong, nothing on screen is red.

**The Ink Acts Rule.** The primary action is ink on paper (or paper on the dark bar). Finalize is paper-white in the ink bar with an oxblood count; it is never coloured.

## Typography

**Display Font:** Libre Caslon Text (with Georgia, Times New Roman, serif), self-hosted, 400, 400 italic, 700.
**Body Font:** Public Sans (with system sans), self-hosted variable 100 to 900.

**Character:** A book serif that reads as law beside a civic, neutral sans that reads as instrument. The serif never sets a control; the sans never sets the document.

The root size is 15px, so app rem values are 15px-based; the sheet sets its own 16px.

### Hierarchy
- **Display** (Caslon 700, 1.75rem, -0.01em): stage page titles such as the Sign head and Review title (1.6rem).
- **Headline** (Caslon 700, 1.4rem): dialog titles (Finalize, Matters).
- **Title** (Caslon 700, 1.2rem, 1.3): question module headings ("1. Matter / jurisdiction"); the document-kind label in the spine (1rem); the brand (1.08rem).
- **Document** (Caslon 400, 16px, 1.7): the sheet. Sheet h1 1.5rem centred 700; h2 1rem 700 over a hairline; meta line italic 0.8rem.
- **Gloss** (Caslon italic, 0.84rem, 1.42): margin-note text, clamped to three lines until opened.
- **Body** (Public Sans 400, 15px, 1.5): controls at 0.85 to 0.9rem; inputs 0.9rem (1rem on phones).
- **Label** (Public Sans 600, 0.8rem): field labels, menu titles, small status (0.72rem). Note level labels are 700 at 0.66rem in oxblood, sentence case with a middot ("Missing · Matter").

### Named Rules
**The Citation Rule.** Every statute or source citation is Caslon italic in faded ink (0.78rem inline), whether in a field label, the sheet or a reference card.

**The Two Hands Rule.** Caslon is the document's hand, Public Sans is the instrument's. A button, tab or input in Caslon, or a document heading in Public Sans, is wrong.

## Layout

The desk is a fixed-height three-column grid under a 3.25rem sticky ink bar: spine (13.5rem) | questions (20 to 24rem, independently scrolling, stable scrollbar gutter) | desk (fills the rest). The desk is a container query context; inside it the sheet (max 44rem) and a 13rem notes column sit centred with a 1.5rem gap and 2rem top padding.

Margin notes are absolutely positioned level with the heading anchor they concern and slide (0.25s) when the sheet reflows. When the desk is narrower than 46rem (container query) the notes column is removed and each note becomes a numbered oxblood mark in the ruled left margin that opens a popover gloss.

At 1180px the spine folds into a horizontal strip above questions | desk. At 860px the layout becomes a single column: the bar drops the matter name and search, a sticky Questions / Summary / Document switch appears under the spine strip, and Finalize moves to a fixed ink dock at the bottom with the save status.

Spacing runs on a rem rhythm (0.25, 0.5, 0.75, 1, 1.5, 2rem). Field stacks use 0.8rem between fields; modules are separated by a hairline with 1.75rem above and below. Non-draft stages (Review, Tools) sit on a paper page (max 76rem, 60rem for Review) on the desk.

## Elevation & Depth

Flat surfaces separated by tone and hairlines, with one physical exception: paper lying on the desk. The sheet and stage pages carry a layered soft paper shadow; floating things (menus, dialogs, the palette, margin-mark popovers) carry a slightly stronger pop shadow. Panes, cards and inputs carry none.

### Shadow Vocabulary
- **Paper** (`box-shadow: 0 1px 1px rgba(27,26,23,.06), 0 6px 18px -6px rgba(27,26,23,.18), 0 24px 48px -24px rgba(27,26,23,.22)`): the sheet and stage page sheets only.
- **Pop** (`box-shadow: 0 2px 4px rgba(27,26,23,.08), 0 16px 40px -12px rgba(27,26,23,.3)`): menus, dialogs, command palette, margin-mark popovers.
- **Focus halo** (`box-shadow: 0 0 0 3px rgba(27,26,23,.1)`): focused inputs, with an ink border.

### Named Rules
**The Only Paper Floats Rule.** Shadow means paper or a popover. Panes, cards, buttons and inputs stay flat and are separated by hairlines and tone.

## Shapes

Nearly square. Controls, inputs, cards, menus and popovers use 4px; list rows inside menus and the outline use 3px; the sheet itself is 1px and dialogs 2px, like cut paper. Pills (999px) are reserved for counts and margin marks. Borders are 1px hairlines in ink at 13% or 26%; the sheet's margin is a double oxblood rule (two 1px lines, 3px apart) at 3rem from the left edge (2.1rem under 640px, 1.9rem under 440px). Sheet h2 headings sit on a hairline. Icons are 24px-grid line drawings at 1.6 stroke, round caps, in currentColor.

## Components

### Buttons
Solid, square, quiet.
- **Shape:** 4px corners, min height 2.25rem, 0 0.9rem padding, Public Sans 600 0.85rem.
- **Primary:** ink fill, paper text; hover pure black; active nudges down 1px.
- **Ghost / Quiet:** transparent with a strong hairline; hover adds a 6.5% ink wash and an ink border; pressed toggles invert to ink.
- **On the bar:** quiet buttons use spine-ink at 22% for the border; Finalize is paper on ink with an oxblood problem count.
- **Text button:** ink with an underline at hairline strength that strengthens on hover; the warn variant is oxblood.
- **Disabled primary:** vellum fill, faded ink text, full opacity.

### Problem Count
A 1.25rem oxblood pill with white tabular numerals (0.7rem, 700). Used on Finalize, the mobile Document switch and the current outline row. On the dark spine an inactive count is a 22% oxblood-pink wash with pink numerals.

### Inputs / Fields
- **Style:** sheet-white fill, strong hairline, 4px, min height 2.4rem, 0.5 by 0.65rem padding. Label above in Public Sans 600 0.8rem, optional citation in Caslon italic beside it, tip below in muted ink.
- **Focus:** ink border plus a 3px 10% ink halo, no outline.
- **Hover:** border darkens to 42% ink.

### Navigation
- **Ink bar:** 3.25rem binding-black bar; brand in Caslon 700; matter name after a faint divider; stages (Draft, Review, Sign, Tools) as text tabs in spine-muted, white when current with a 2px spine-ink underline at the bar's foot.
- **Spine outline:** numbered sections (Caslon lining tabular numerals) with an open-problem count or a settled check; the current row becomes a paper tab with ink text, like a page pulled from the binding.
- **Mode toggle:** Lawyer / Guided segmented control in a recessed track, pressed segment in spine-ink.

### Document Sheet
The sheet is the product. Warm-white paper, 1px corners, paper shadow, oxblood double margin rule, Caslon 16px at 1.7. Bracketed blanks render as oxblood text on a 7% oxblood wash with a dashed oxblood underline; clicking a blank or heading opens its question. A changed clause flashes a warm brass highlight (rgba(196,152,62,.32)) that fades over 1.8s, disabled under reduced motion.

### Margin Glosses
Pencil notes beside the sheet: an oxblood hairline down the left of each note, a dashed leader to the sheet edge, a small oxblood level label ("Missing · Matter"), Caslon italic text in a dark brown ink (#3b2a26), and an underlined oxblood "Answer in ..." link. On narrow desks they become 1.35rem numbered oxblood rings in the margin that fill solid on hover or when open, and open a 4px paper popover with the same content.

### Dialogs
Finalize and Matters open as paper sheets (2px corners, pop shadow) over a 42% warm-black backdrop, rising 10px into place (0.26s). Section titles are Caslon; sections are divided by hairlines. Export options are bordered 4px tiles; the primary option is ink.

## Do's and Don'ts

### Do:
- **Do** keep oxblood (#7a1f22) for problems only: counts, blanks, notes, the margin rule, error text.
- **Do** make ink (#1b1a17) the primary action and focus colour; on the dark bar, invert to paper.
- **Do** set the document, headings, brand and citations in Libre Caslon Text, with citations in italic.
- **Do** set controls, labels and status in Public Sans.
- **Do** use 4px corners, 1px hairlines at 13% or 26% ink, and the paper shadow only on paper.
- **Do** anchor every note level with the clause it concerns and make it lead straight to the input that fixes it.
- **Do** honour reduced motion: entrance animations and the changed-clause flash collapse to nothing.

### Don't:
- **Don't** use oxblood for buttons, selected states, links that are not fixes, or decoration.
- **Don't** put shadows on panes, cards, buttons or inputs.
- **Don't** introduce rounded-card SaaS styling (8px+ corners, white cards on grey) or a coloured brand accent.
- **Don't** set document text in a sans or controls in the serif.
- **Don't** add uppercase tracked eyebrows or kickers above headings; labels are sentence case.
- **Don't** add legal disclaimers, attorney-review banners or validity notices to any surface.
