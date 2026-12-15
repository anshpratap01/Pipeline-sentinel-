---
name: Pipeline Sentinel
description: CI failures explained and pull requests scored, shown as printed strips in a charcoal rack.
colors:
  paper: "#f4efe3"
  paper-deep: "#ebe3d1"
  strip: "#f1e7cd"
  strip-edge: "#d9cdaf"
  rule: "#cbbf9f"
  ink: "#16171a"
  ink-soft: "#4a4840"
  ink-faint: "#6b6757"
  rack: "#23272b"
  rack-raised: "#2d3237"
  rack-line: "#3c4248"
  rack-text: "#e9e3d3"
  rack-soft: "#b3ad9c"
  risk-low: "#3e8e5a"
  risk-mid: "#d99a1e"
  risk-high: "#c8372d"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 6vw, 4.75rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 125"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.6rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 125"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 700
    lineHeight: 1.375
    fontVariation: "'wdth' 100"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    fontVariation: "'wdth' 100"
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 700
    letterSpacing: "0.1em"
    fontVariation: "'wdth' 100"
  data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "1.05rem"
    fontWeight: 600
    lineHeight: 1.25
    fontFeature: "'tnum' 1"
  data-small:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.76rem"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "'tnum' 1"
rounded:
  strip: "2px"
  stamp: "3px"
  holder: "4px"
  control: "6px"
  rack: "10px"
spacing:
  holder-gap: "3px"
  strip-cell-x: "12px"
  strip-cell-y: "10px"
  slot-gap: "8px"
  rack-pad-sm: "12px"
  rack-pad: "16px"
  gutter-sm: "20px"
  gutter: "32px"
  section-sm: "64px"
  section: "96px"
  container: "1240px"
  container-app: "1320px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.strip}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
  button-secondary-hover:
    backgroundColor: "{colors.paper-deep}"
  button-on-rack:
    backgroundColor: "{colors.strip}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
  nav-link:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
  nav-link-hover:
    backgroundColor: "{colors.paper-deep}"
  input-filter:
    backgroundColor: "{colors.strip}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
  repo-item-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.strip}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
  rack:
    backgroundColor: "{colors.rack}"
    textColor: "{colors.rack-text}"
    rounded: "{rounded.rack}"
    padding: "{spacing.rack-pad}"
  strip:
    backgroundColor: "{colors.strip}"
    textColor: "{colors.ink}"
    rounded: "{rounded.strip}"
  holder-high:
    backgroundColor: "{colors.risk-high}"
    rounded: "{rounded.holder}"
    padding: "{spacing.holder-gap}"
  stamp:
    textColor: "{colors.ink}"
    rounded: "{rounded.stamp}"
    padding: "4px 6px"
  log-well:
    backgroundColor: "#1a1d20"
    textColor: "{colors.rack-text}"
    typography: "{typography.data-small}"
    padding: "12px 16px"
---

# Design System: Pipeline Sentinel

## Overview

**Creative North Star: "The Flight Strip Board"**

Every pull request and every failed CI run is a printed strip of buff card stock slotted into a charcoal rack, the way a controller's flight progress strips sit in their bay. The strip's coloured holder is the risk band; nothing else on the page carries colour. The product is shown working as a strip bay with real demo data, never pictured as a glowing dashboard screenshot.

The world is two inks on paper: near-black ink on warm buff stock, with the charcoal rack as the only dark surface. Information lives in a strict ruled grid of fields: a callsign-style number, a title with measured metrics, an age, and a stamped risk box. Numbers are set in tabular monospace so columns of figures line up like a printed form. Display type is Archivo pushed to its wide axis; running text is Archivo at normal width.

One interaction defines the system: strips are buttons, and selecting one slides it out of the rack and unfolds its detail beneath, with the AI explanation on buff stock beside the raw evidence on charcoal. Strips slide horizontally with an exponential ease-out; nothing else is meant to animate.

**Key Characteristics:**
- Buff paper page, charcoal rack, buff strips: two inks, one dark carrier surface.
- Green, amber and red appear only as holders, stamps and the band legend, and mean risk band only.
- Ruled field grid on every strip, hairline dividers in the strip-edge tone.
- Archivo wide (wdth 125) for display, normal width for text; JetBrains Mono for data only, always tabular.
- Signature motion: the selected strip slides out 6px (phones) / 14px (≥640px) over 420ms on an expo ease-out while its detail unfolds.

## Colors

A warm paper-and-ink palette with a single charcoal carrier and three signal colours reserved for risk.

### Primary
- **Press Ink** (ink): All primary text, rules that close a section (`border-ink`), the primary button fill, the active repository row, focus outlines on paper.
- **Charcoal Rack** (rack): The bay that holds strips, the closing call-to-action panel, inline code wells for the webhook URL. The only large dark surface.

### Neutral
- **Buff Paper** (paper): Page background and browser theme colour.
- **Deep Buff** (paper-deep): Alternate section bands, hover fill for nav links and secondary buttons, loading placeholders on paper.
- **Strip Stock** (strip): The face of every strip and the AI-explanation half of a detail panel; also the text colour on ink fills.
- **Strip Edge** (strip-edge): Hairline field dividers inside a strip.
- **Ruled Line** (rule): Section borders, list dividers, input stroke, scrollbar thumb on paper.
- **Soft Ink** (ink-soft): Secondary copy, metrics, ages, captions.
- **Faint Ink** (ink-faint): Small field labels, notes, monospace station names, hints.
- **Raised Rack** (rack-raised): The measured-facts half of a PR detail; loading strip placeholders.
- **Rack Line** (rack-line): Default holder colour, gaps between detail panes, log header rule, dashed empty-rack border.
- **Rack Text** (rack-text): Primary text on the rack and in the log well; focus outline on the rack.
- **Rack Soft** (rack-soft): Secondary text on the rack: legend, board caption, fact labels.

### Tertiary (risk signals)
- **Holder Green** (risk-low): Low band, risk ≤ 40%.
- **Holder Amber** (risk-mid): Medium band, 40–70%.
- **Holder Red** (risk-high): High band (> 70%) and every failed run; also the border of error alerts.

### Named Rules
**The Holder Means Risk Rule.** Green, amber and red are holder, stamp and legend colours that encode the risk band and nothing else. A surface that is not reporting risk or failure never takes a signal colour.

**The Two Inks Rule.** Every surface is ink on buff or rack-text on charcoal. No third hue, no gradients, no tinted cards.

## Typography

**Display Font:** Archivo, variable width axis (fallback ui-sans-serif, system-ui)
**Body Font:** Archivo at wdth 100
**Label/Mono Font:** JetBrains Mono (fallback ui-monospace), for data only

**Character:** A wide, heavy grotesque that reads like the stencilled header of a control-room board, paired with a plain monospace that prints figures like a teletype.

### Hierarchy
- **Display** (800, 2.6rem → 3.6rem → 4.4rem → 4.75rem across sm/lg/xl, line-height 0.98, wdth 125, -0.025em): The landing headline only, balanced wrap.
- **Headline** (700, 2rem → 2.6rem, leading-tight, wdth 125): Section headings on the landing page and the repository name on the dashboard (800 there, 2rem → 2.5rem).
- **Title** (700, 1.08–1.25rem): Run-line stations, connect steps, rack titles on the dashboard.
- **Body** (400, 0.95–1.08rem, line-height 1.625): Subcopy, detail text, spec sheet; held to 38–40ch beside headings and 70ch in setup copy.
- **Label** (600–700, 0.62–0.78rem, 0.08–0.12em tracking, uppercase): Strip field labels ("PR", "Failed run"), stamp words, detail section heads ("Root cause"), the repository list heading, small chips.
- **Data** (JetBrains Mono 600, 1.05rem, tabular): The callsign number and stamped percentage; 0.74–0.8rem for metrics, station names, URLs and log text.
- **Wordmark** (Archivo 700, 1.05rem, wdth 112, -0.01em): "Pipeline Sentinel" next to the shield mark.

### Named Rules
**The Mono Is Data Rule.** JetBrains Mono sets numbers, identifiers, URLs, commands and logs, always with tabular numerals. It never sets prose or headings.

**The Wide For Display Rule.** The wdth axis goes to 125 for display and headline sizes and 112 for the wordmark; everything at text size stays at 100.

## Layout

Single centred column, 1240px max on the landing page and 1320px on the dashboard, with 20px gutters on phones and 32px from 640px up. Landing sections alternate paper and deep-buff bands separated by ruled lines, with 64px vertical padding on phones and 80–96px from 640px.

Landing content often splits into a narrow heading column and a wide working column (0.8fr / 1.6fr at lg). The dashboard is a 17rem repository rail (sticky at lg) beside the board.

The strip grid is the system's spine: at ≥640px four ruled fields of 6.5rem / 1fr / 5.5rem / 7rem (callsign, change, age, stamp). On phones it collapses to two columns: callsign and stamp share the first row, the title takes the full second row, and the age field is hidden. Strips stack with 8px between slots inside a rack padded 12px (16px from 640px). Detail panels split at md (PR) or lg (failed run) into a buff explanation pane and a charcoal evidence pane, separated by a 1px rack-line gap.

The run line is an unbroken horizontal ruler at md with a 24px tick pattern at 35% ink and ringed station dots; on phones it becomes a vertical left rule.

## Elevation & Depth

Mostly flat paper. Depth comes from the dark rack sitting on light paper and from one lifted state: a pulled strip. The rack carries a soft low shadow so it reads as a physical bay; the pulled holder casts a short shadow down-left as it slides out. The primary call to action has a tight ink drop shadow.

### Shadow Vocabulary
- **Rack bay** (`box-shadow: 0 18px 40px -24px rgb(22 23 26 / 0.55), 0 2px 6px -2px rgb(22 23 26 / 0.35)`): Every rack and the closing panel.
- **Pulled strip** (`box-shadow: -10px 10px 22px -14px rgb(0 0 0 / 0.7)`): Only on a holder whose strip is selected.
- **Primary press** (`box-shadow: 0 8px 18px -10px rgb(22 23 26 / 0.7)`): The landing page's primary demo button.

### Named Rules
**The Only Lift Is The Pull Rule.** Strips are flat in the rack; a strip gains a shadow only while it is pulled out.

## Shapes

Tight, printed-form corners. Strips are 2px, stamp boxes 3px, holders 4px around a 3px coloured margin, buttons and inputs 6px, and the rack 10px. The only round shapes are avatars and the run-line station rings. Borders are hairlines (1px) for fields and dividers; 2px is reserved for the stamp outline and the connect steps' top rule. Empty racks use a dashed rack-line border.

## Components

### Buttons
- **Shape:** gently squared (6px).
- **Primary:** ink fill, strip-stock text, 600 weight, 12px 20px, trailing arrow icon that nudges 2px right on hover; hover darkens to #2b2c30.
- **Secondary:** 1px ink outline on paper, ink text, same padding, deep-buff fill on hover; may lead with the GitHub mark.
- **On rack:** strip-stock fill with ink text on the charcoal close panel; hover goes to white.
- **Compact (top bar "Log in"):** 1px ink outline, 8px 14px, inverts to ink fill with strip text on hover.
- **Focus:** 2px ink outline, 3px offset; rack-text outline on charcoal.

### Chips
- **Style:** 3px corners, 1px border (ink, rule or rack-soft), 0.62–0.66rem uppercase 600–700 label with 0.08–0.1em tracking. Used for "Demo board", "Sample data" and "Private". No fill.

### Cards / Containers
- **Rack:** charcoal, 10px corners, rack-bay shadow, 12–16px padding, a caption row with the band legend above the strips.
- **Setup panel:** strip-stock fill, 1px ink border, 6px corners, 20px padding.
- **Alerts:** 1px risk-high border on a pale red fill, dark red text, 6px corners.

### Inputs / Fields
- **Style:** strip-stock fill, 1px rule stroke, 6px corners, 8px 12px, faint-ink placeholder.
- **Focus:** border shifts to ink; no glow.

### Navigation
- **Top bar:** shield mark (28px) plus the wide wordmark on the left; text links at 0.9rem with 6px-cornered deep-buff hover fills; outlined "Log in" at the end. On phones the text links hide, leaving the mark and the log-in button.
- **Repository rail:** stacked rows, name 600 over owner in faint ink; the active row inverts to ink with strip text.

### Flight Strip (signature)
A strip is a full-width button: the buff strip face sits inside a holder whose 3px margin is the risk colour. Fields are separated by strip-edge hairlines: callsign (uppercase label over a mono number and the repository), change (600 title over a mono metrics line), age, and the stamp. The **stamp** is a 2px band-coloured outline box holding the mono figure in ink and the uppercase band word in the band colour. Selecting a strip sets it "out": it slides right and lifts, and its detail unfolds below on a 420ms grid-rows transition. Reduced motion removes both transitions.

### Detail Panel
Two panes joined by a 1px rack-line gap. The buff pane holds the plain-language reading (root cause and suggested fix, or the risk sentence) with a note naming the source. The charcoal pane holds the evidence: the measured PR facts as a labelled grid on raised rack, or the job log in a #1a1d20 well with a small uppercase header and scrollable mono text.

### Run Line
A ruled horizontal measure with tick marks and ringed stations, each with a mono station name, a bold title and a short line of soft-ink copy.

## Do's and Don'ts

### Do:
- **Do** show the product as working strips with real sample data inside a charcoal rack.
- **Do** colour a holder and its stamp by risk band: green ≤ 40%, amber 40–70%, red > 70% and every failed run.
- **Do** set every figure, identifier and log line in JetBrains Mono with tabular numerals.
- **Do** keep the AI explanation on buff stock directly beside the raw evidence on charcoal.
- **Do** separate strip fields with 1px strip-edge hairlines and keep the 6.5rem / 1fr / 5.5rem / 7rem field grid at ≥640px.
- **Do** animate only the strip pull and its unfold (420ms, cubic-bezier(0.16, 1, 0.3, 1)), and drop both under reduced motion.

### Don't:
- **Don't** use green, amber or red for anything that is not a risk band or a failure.
- **Don't** introduce a third ink, gradients or tinted cards; surfaces are buff or charcoal.
- **Don't** use a dark hero with a glowing dashboard screenshot and a row of feature cards.
- **Don't** set prose or headings in the monospace.
- **Don't** give resting strips a shadow; only a pulled strip lifts.
