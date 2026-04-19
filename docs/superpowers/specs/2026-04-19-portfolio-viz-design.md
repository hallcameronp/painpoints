# Home Depot App Review Analyzer — Design Spec

**Date:** 2026-04-19  
**Type:** Portfolio landing page  
**Audience:** Product and design leaders evaluating analytical depth  
**Goal:** Visitor leaves having seen a genuinely insightful piece of work and clicks through to see more

---

## Overview

An interactive visualization landing page analyzing Home Depot App Store reviews across 11 customer journey stages. The central stories are: (1) where in the journey customers suffer most, and (2) which specific pain points recur most. The page is the portfolio piece itself — not a description of the work, but the work.

---

## Architecture

**Stack:** Next.js (static export) + D3.js  
**Data:** Static JSON bundled at build time. D3 aggregates client-side — no server required.  
**Deployment:** Static export compatible (Vercel, GitHub Pages, etc.)

### Data Shape

A single flat JSON file (`data/reviews.json`) containing all records. Each record:

```json
{
  "review_id": "string",
  "stage": "purchase",
  "pain_point": "Payment failure",
  "sentiment": "negative",
  "quote": "App declined my card three times...",
  "helpfulness_count": 312,
  "review_date": "2023-08-14"
}
```

D3 computes per-stage pain scores client-side: `sum(helpfulness_count)` for reviews where `sentiment === "negative"`, per stage, then min-max normalized to a 0–10 scale across all stages. Severity thresholds: 0–3 = Low, 4–6 = Medium, 7–10 = High.

---

## Page Structure

Viz-first layout. No elaborate framing — the data does the talking.

1. **Minimal nav** — name on the left, Work / About / Contact links on the right
2. **One-line context** — e.g. "Where do Home Depot customers get stuck?" + one sentence description
3. **Hero visualization** — full-width bar chart (see below)
4. **Drill-down panel** — slides open below chart on stage click (see below)
5. **Footer** — methodology link, year, name

---

## Hero Visualization

A horizontal bar chart with all 11 stages in **journey order** left to right:

> Login → Search/Browse → Plan → Purchase → Receive Delivery → Pickup Item → Track Order → Return Item → Cancel Item → Use Item → Other

**Bar height** = helpfulness-weighted negative sentiment score (0–10 scale)  
**Bar color** = severity encoding:
- Light blue: low pain (0–3)
- Orange: medium pain (4–6)
- Red: high pain (7–10)

**Interactions:**
- Hover → tooltip showing stage name, review count, average star rating
- Click → selects stage, bar gets a highlight ring, drill-down panel opens below
- Click same stage again → deselects, panel closes

**Axes:** Y-axis labeled "Pain Score"; X-axis stage labels below bars. No gridlines — keep it clean.

---

## Drill-Down Panel

Opens below the hero chart when a stage is selected. White card, subtle drop shadow.

**Header row:** Stage name + severity label (e.g. "PURCHASE · HIGH PAIN") on the left; review count + avg star rating on the right; close (✕) button far right.

**Two-column body:**

### Left — Pain Point Bars
Ranked list of pain point categories for the selected stage. Each row:
- Pain point label
- Horizontal bar sized to review count
- Review count number
- Left border color = severity (red = high, orange = medium, muted slate = low)

Clicking a pain point row filters the quotes on the right to that pain point. Selected pain point gets a filled background.

### Right — Quotes
Top 2–3 quotes for the selected pain point, sorted descending by helpfulness count. Each quote card:
- Italic quote text (the `quote` field — a curated excerpt, not full review)
- Star rating (rendered as stars)
- Helpfulness count ("👍 312 found this helpful")

Default state (no pain point selected): shows the top quote for the top pain point automatically.

---

## Visual Theme

**Light clean.** White and light gray backgrounds, system sans-serif throughout.

| Element | Value |
|---|---|
| Page background | `#f8fafc` |
| Card / panel background | `#ffffff` |
| Primary text | `#0f172a` |
| Secondary text | `#64748b` |
| Label / metadata | `#94a3b8` |
| High pain bar | `#dc2626` |
| Medium pain bar | `#ea580c` |
| Low pain bar | `#bfdbfe` |
| Panel shadow | `0 1px 3px rgba(0,0,0,0.08)` |
| Border / divider | `#e2e8f0` |

Typography: system-ui / -apple-system stack. No custom font loading needed.

---

## Components

| Component | Responsibility |
|---|---|
| `HeroChart` | D3 bar chart, stage selection state, tooltip |
| `DrillDownPanel` | Opens/closes based on selected stage; owns pain point selection state |
| `PainPointList` | Ranked bars within drill-down left column |
| `QuoteList` | Filtered quotes in drill-down right column |
| `Tooltip` | Hover tooltip for hero chart bars |
| `data/loader.ts` | Loads and aggregates JSON data; computes pain scores |

State lives in the page component and flows down — no global store needed at this scale.

---

## Out of Scope

- Time-series / "Over Time" view
- Competitor app comparison
- Authentication or user accounts
- CMS or editable content
- Mobile-optimized layout (desktop portfolio audience assumed)
