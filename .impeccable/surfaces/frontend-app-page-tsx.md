---
version: 1
slug: "frontend-app-page-tsx"
primary_target: "frontend/app/page.tsx"
related_targets: ["frontend/app/dashboard/page.tsx"]
---

## Scope

Landing page `/` (Persuade) and dashboard `/dashboard` (Operate), sharing one world. Audience: developers and evaluators (examiners, recruiters) in equal measure; most evaluators enter through the demo.

## Direction contract

THESIS: Every pull request and failed run is a printed strip in a rack; the holder colour is the risk. The page refuses the category default of a dark hero with a glowing dashboard screenshot and a row of feature cards: the product is shown working as a strip bay, not pictured.

OWN-WORLD: Buff strip stock (#EFE6CF family) and near-black ink on a charcoal rack (#22262A). Two inks everywhere; green, amber and red holders are the only colour and encode risk band only. Strip fields sit in a strict ruled grid: callsign-style PR number, title, measured metrics in tabular mono numerals, a stamped risk box. Archivo (wide for display, normal for text), JetBrains Mono for data only.

STORY: The visitor understands that Pipeline Sentinel reads failed CI logs and scores pull requests before merge, believes it because the strips show real demo data with the AI explanation beside the raw log, and clicks Try the live demo (or Login with GitHub).

FIRST VIEWPORT: Top bar with shield mark, name, GitHub link and Log in. Left: wide display headline and one line of subcopy, primary Try the live demo plus Login with GitHub. Right/below at full width: the charcoal rack with four slotted strips (two repos), one red failed-run strip pulled half out showing root cause and fix beside log lines. A single run line under the rack: push, webhook, analysis, risk.

FORM: Flight Strip Board, my grounded candidate 4 of 7, seed:e06072d744a772cc. Raises: unbroken run line (from Step Row); tabular numerals with ruled measurement marks (from Forge); colour encodes risk only (from Gravity Rain Garden); two-ink discipline (from Noir One-Sheet). Signature interaction: strips are buttons; selecting one slides it out of the rack to reveal its detail. Motion grammar: strips slide horizontally with an exponential ease-out; nothing else animates.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Team credit and GitHub link live in the footer; no testimonials, customers or accuracy claims.
