# Drafting Lab precedent sources

Collected 2026-10-22. These are reference materials in Drafting Lab, not additional jurisdiction packs. General drafting remains the default. The library contains eight complete-form references, 24 original teaching variants and six adaptation exercises.

## Complete originals

| Source | Version and location | Distribution in this app |
| --- | --- | --- |
| [Texas unmarried / children](https://www.txcourts.gov/media/1456662/will-unmarried-w-children-english.pdf) | Supreme Court Misc. Dkt. 23-9037, 2023; 18 pages | Official original link and original reading guide |
| [Texas married / children](https://www.txcourts.gov/media/1456664/will-married-w-children-english.pdf) | Same order; 20 pages | Official original link and original reading guide |
| [Texas unmarried / no children](https://www.txcourts.gov/media/1456663/will-unmarried-w-no-children-english.pdf) | Same order; 15 pages | Official original link and original reading guide |
| [Texas married / no children](https://www.txcourts.gov/media/1456661/will-married-w-no-children-english.pdf) | Same order; 15 pages | Official original link and original reading guide |
| [Maine statutory will](https://legislature.maine.gov/statutes/18-c/title18-Csec2-517.pdf) | 18-C §2-517; PDF generated 2025-10-20 | Official original link and original reading guide |
| [Michigan statutory will](https://www.kalcounty.gov/DocumentCenter/View/1488/A-Guide-to-Medical-and-Legal-Decisions-PDF) | Legislature’s *Planning for Your Peace of Mind*, revised May 2022, hosted by Kalamazoo County; will form in the booklet | Government-hosted original link, original reading guide and separate 2023 amendment link |
| [Wisconsin basic will](https://docs.legis.wisconsin.gov/document/statutes/853.55) | Wis. Stat. §853.55 | Official original link plus State Law Library locator |
| [Wisconsin basic will with trust](https://docs.legis.wisconsin.gov/document/statutes/853.56) | Wis. Stat. §853.56 | Official original link plus State Law Library locator |

Texas sources were read as official PDFs. The Maine PDF returned HTTP 200; its own version footer is recorded rather than claiming it is the newest compilation. The 2022 Michigan booklet was inspected and labelled by its own date; the [2023 amending act](https://www.legislature.mi.gov/documents/2023-2024/publicact/archive/2023-PA-0072.htm) is a separate comparison, not silently substituted for that version. Legislature endpoints for Michigan were blocked/unreachable during direct checks. Wisconsin statute endpoints timed out during direct checks; their URLs were verified against the [State Law Library’s current form links](https://wilawlibrary.gov/topics/estate/wills.php), and that accessible locator is included in the app.

## Reproduction approach

The app does not redistribute source PDFs, statutory form bodies, publisher notes or notices. Complete originals open at the publisher or government host. Michigan’s act calls for verbatim printing/distribution of its statutory form. Maine’s publication includes a specific republication notice, and the Michigan booklet limits reproduction for resale/profit. Texas forms also identify provisions that should not be altered. Linking the intact originals retains their text, layout and notices without adding publisher notices to our interface.

The 24 in-app passages are separately authored teaching variants, explicitly labelled as such. Each has a drafting-purpose annotation, a question to check, and related source reading with a specific section location. They are not described as verbatim source extracts or copies of statutory forms. The six adaptation prompts and checkpoints are original educational material. No third-party licensed code or commercial form text was imported.

## Behaviour and checks

Complete precedents support search and jurisdiction filtering. Clause comparisons group four variants per topic. Adaptation exercises can start from a chosen variant and retain independent notes; replacing a nonempty adaptation asks first. The existing Lab storage, corruption protection and competing-tab guard also cover these notes. Download exercise notes includes both the original five lessons and all six adaptation attempts.

`tests/precedents-repro.mjs` covers content counts, reference integrity, metadata, original-text labels, saved-data compatibility, isolated recovery, invalid keys and export coverage. Existing Lab regressions still run. Full build/lint and browser checks are recorded in the implementation plan.
