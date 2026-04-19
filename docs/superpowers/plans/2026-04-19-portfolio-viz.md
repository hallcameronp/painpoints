# Portfolio Viz Landing Page — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js + D3 portfolio landing page visualizing Home Depot app reviews across 11 customer journey stages, with an interactive drill-down showing pain points and helpfulness-ranked quotes.

**Architecture:** `page.tsx` (Server Component) imports `reviews.json` and calls `loader.ts` at build time, passing pre-computed `StageSummary[]` to `InteractiveViz` (Client Component). D3 renders the hero bar chart via `useEffect`. Drill-down panel is pure React. No server, no database — static export.

**Tech Stack:** Next.js 15 (App Router, static export), D3 v7, TypeScript, CSS Modules, Jest + React Testing Library

---

## File Map

| File | Responsibility |
|---|---|
| `src/data/types.ts` | All shared TypeScript types and stage constants |
| `src/data/loader.ts` | Aggregates raw reviews into `StageSummary[]`; runs at build time |
| `public/data/reviews.json` | Raw review dataset (replace with real data) |
| `src/components/HeroChart.tsx` | D3 bar chart; hover tooltip; fires `onSelect` |
| `src/components/HeroChart.module.css` | Chart container + tooltip styles |
| `src/components/DrillDownPanel.tsx` | Slide-open panel; header + two-column layout |
| `src/components/DrillDownPanel.module.css` | Panel layout styles |
| `src/components/PainPointList.tsx` | Left column: ranked pain point bars |
| `src/components/PainPointList.module.css` | Pain point row styles |
| `src/components/QuoteList.tsx` | Right column: filtered quote cards |
| `src/components/QuoteList.module.css` | Quote card styles |
| `src/components/InteractiveViz.tsx` | Client wrapper; owns `selectedStage` + `selectedPainPoint` state |
| `src/components/InteractiveViz.module.css` | Section layout |
| `src/components/Nav.tsx` | Minimal nav bar |
| `src/components/Nav.module.css` | Nav styles |
| `src/app/layout.tsx` | Root layout: Nav + main + footer |
| `src/app/page.tsx` | Server Component: loads data, passes to InteractiveViz |
| `src/app/page.module.css` | Page intro styles |
| `src/app/globals.css` | CSS custom properties, reset |
| `__tests__/data/loader.test.ts` | Unit tests for aggregation logic |
| `__tests__/components/DrillDownPanel.test.tsx` | Panel open/close, header content |
| `__tests__/components/PainPointList.test.tsx` | Row rendering, selection callback |
| `__tests__/components/QuoteList.test.tsx` | Quote rendering, sort order |
| `next.config.ts` | Static export + D3 transpile |
| `jest.config.ts` | Jest + next/jest + RTL setup |
| `jest.setup.ts` | `@testing-library/jest-dom` import |

---

### Task 1: Scaffold and configure

**Files:**
- Create: `next.config.ts`
- Create: `src/app/globals.css`
- Modify: `.gitignore`

- [ ] **Step 1: Scaffold Next.js into the current directory**

```bash
npx create-next-app@latest . --typescript --no-tailwind --eslint --app --src-dir --import-alias "@/*" --yes
```

Expected: Next.js files created. Existing `docs/` and `.git/` preserved.

- [ ] **Step 2: Install D3**

```bash
npm install d3
npm install --save-dev @types/d3
```

- [ ] **Step 3: Replace next.config.ts**

```typescript
import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export',
  transpilePackages: ['d3', 'internmap', 'robust-predicates'],
};

export default config;
```

- [ ] **Step 4: Replace src/app/globals.css**

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-text-primary: #0f172a;
  --color-text-secondary: #64748b;
  --color-text-label: #94a3b8;
  --color-border: #e2e8f0;
  --color-pain-high: #dc2626;
  --color-pain-medium: #ea580c;
  --color-pain-low: #bfdbfe;
  --shadow-panel: 0 1px 3px rgba(0, 0, 0, 0.08);
  --font: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

body {
  background: var(--color-bg);
  color: var(--color-text-primary);
  font-family: var(--font);
  line-height: 1.5;
}

button {
  cursor: pointer;
  border: none;
  background: none;
  font-family: inherit;
}
```

- [ ] **Step 5: Add .superpowers/ to .gitignore**

Append to `.gitignore`:
```
.superpowers/
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js with static export and CSS tokens"
```

---

### Task 2: TypeScript types

**Files:**
- Create: `src/data/types.ts`

- [ ] **Step 1: Create src/data/types.ts**

```typescript
export type Stage =
  | 'login'
  | 'search_browse'
  | 'plan'
  | 'purchase'
  | 'receive_delivery'
  | 'pickup_item'
  | 'track_order'
  | 'return_item'
  | 'cancel_item'
  | 'use_item'
  | 'other';

export const STAGE_ORDER: Stage[] = [
  'login',
  'search_browse',
  'plan',
  'purchase',
  'receive_delivery',
  'pickup_item',
  'track_order',
  'return_item',
  'cancel_item',
  'use_item',
  'other',
];

export const STAGE_LABELS: Record<Stage, string> = {
  login: 'Login',
  search_browse: 'Search / Browse',
  plan: 'Plan',
  purchase: 'Purchase',
  receive_delivery: 'Receive Delivery',
  pickup_item: 'Pickup Item',
  track_order: 'Track Order',
  return_item: 'Return Item',
  cancel_item: 'Cancel Item',
  use_item: 'Use Item',
  other: 'Other',
};

export type Severity = 'low' | 'medium' | 'high';

export type Review = {
  review_id: string;
  stage: Stage;
  pain_point: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  star_rating: 1 | 2 | 3 | 4 | 5;
  quote: string;
  helpfulness_count: number;
  review_date: string;
};

export type PainPointSummary = {
  name: string;
  reviewCount: number;
  severity: Severity;
  topQuotes: Review[];
};

export type StageSummary = {
  stage: Stage;
  label: string;
  painScore: number;
  severity: Severity;
  reviewCount: number;
  avgStarRating: number;
  painPoints: PainPointSummary[];
};
```

- [ ] **Step 2: Commit**

```bash
git add src/data/types.ts
git commit -m "feat: add TypeScript types for review data model"
```

---

### Task 3: Jest setup

**Files:**
- Create: `jest.config.ts`
- Create: `jest.setup.ts`

- [ ] **Step 1: Install testing dependencies**

```bash
npm install --save-dev jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

- [ ] **Step 2: Create jest.config.ts**

```typescript
import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({ dir: './' });

const config: Config = {
  setupFilesAfterFramework: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};

export default createJestConfig(config);
```

- [ ] **Step 3: Create jest.setup.ts**

```typescript
import '@testing-library/jest-dom';
```

- [ ] **Step 4: Add test script to package.json**

In `package.json`, ensure `scripts` contains:
```json
"test": "jest",
"test:watch": "jest --watch"
```

- [ ] **Step 5: Verify Jest runs**

```bash
npx jest --passWithNoTests
```

Expected: `No tests found` or `Test Suites: 0 passed`.

- [ ] **Step 6: Commit**

```bash
git add jest.config.ts jest.setup.ts package.json
git commit -m "chore: add Jest and React Testing Library"
```

---

### Task 4: Data loader with TDD

**Files:**
- Create: `src/data/loader.ts`
- Create: `__tests__/data/loader.test.ts`

- [ ] **Step 1: Write failing tests**

Create `__tests__/data/loader.test.ts`:

```typescript
import { computeRawPainScore, normalizePainScores, getStagesSummary } from '@/data/loader';
import type { Review } from '@/data/types';

const makeReview = (overrides: Partial<Review> = {}): Review => ({
  review_id: 'r1',
  stage: 'purchase',
  pain_point: 'Payment failure',
  sentiment: 'negative',
  star_rating: 1,
  quote: 'Test quote',
  helpfulness_count: 10,
  review_date: '2024-01-01',
  ...overrides,
});

describe('computeRawPainScore', () => {
  it('sums helpfulness_count for negative reviews in a stage', () => {
    const reviews = [
      makeReview({ stage: 'purchase', sentiment: 'negative', helpfulness_count: 100 }),
      makeReview({ stage: 'purchase', sentiment: 'negative', helpfulness_count: 50 }),
      makeReview({ stage: 'purchase', sentiment: 'positive', helpfulness_count: 200 }),
      makeReview({ stage: 'login', sentiment: 'negative', helpfulness_count: 300 }),
    ];
    expect(computeRawPainScore(reviews, 'purchase')).toBe(150);
  });

  it('returns 0 when no negative reviews exist for a stage', () => {
    const reviews = [makeReview({ stage: 'login', sentiment: 'positive' })];
    expect(computeRawPainScore(reviews, 'purchase')).toBe(0);
  });
});

describe('normalizePainScores', () => {
  it('normalizes min to 0 and max to 10', () => {
    const raw = { purchase: 1000, return_item: 500, login: 0 } as any;
    const result = normalizePainScores(raw);
    expect(result.purchase).toBe(10);
    expect(result.login).toBe(0);
    expect(result.return_item).toBeCloseTo(5, 0);
  });

  it('returns 5 for all stages when all raw scores are equal', () => {
    const raw = { purchase: 100, login: 100 } as any;
    const result = normalizePainScores(raw);
    expect(result.purchase).toBe(5);
    expect(result.login).toBe(5);
  });
});

describe('getStagesSummary', () => {
  it('returns summaries in STAGE_ORDER order', () => {
    const reviews = [
      makeReview({ stage: 'return_item' }),
      makeReview({ stage: 'login' }),
    ];
    const result = getStagesSummary(reviews);
    expect(result[0].stage).toBe('login');
    const returnIdx = result.findIndex(s => s.stage === 'return_item');
    const loginIdx = result.findIndex(s => s.stage === 'login');
    expect(returnIdx).toBeGreaterThan(loginIdx);
  });

  it('sorts pain points by reviewCount descending', () => {
    const reviews = [
      makeReview({ pain_point: 'App crash' }),
      makeReview({ pain_point: 'Payment failure' }),
      makeReview({ pain_point: 'Payment failure' }),
    ];
    const result = getStagesSummary(reviews);
    const purchase = result.find(s => s.stage === 'purchase')!;
    expect(purchase.painPoints[0].name).toBe('Payment failure');
    expect(purchase.painPoints[1].name).toBe('App crash');
  });

  it('includes top 3 quotes per pain point sorted by helpfulness descending', () => {
    const reviews = [
      makeReview({ pain_point: 'Payment failure', helpfulness_count: 100, review_id: 'r1' }),
      makeReview({ pain_point: 'Payment failure', helpfulness_count: 300, review_id: 'r2' }),
      makeReview({ pain_point: 'Payment failure', helpfulness_count: 50,  review_id: 'r3' }),
      makeReview({ pain_point: 'Payment failure', helpfulness_count: 200, review_id: 'r4' }),
    ];
    const result = getStagesSummary(reviews);
    const quotes = result.find(s => s.stage === 'purchase')!.painPoints[0].topQuotes;
    expect(quotes).toHaveLength(3);
    expect(quotes[0].review_id).toBe('r2');
    expect(quotes[1].review_id).toBe('r4');
    expect(quotes[2].review_id).toBe('r1');
  });

  it('computes avgStarRating across all reviews in stage', () => {
    const reviews = [
      makeReview({ star_rating: 1 }),
      makeReview({ star_rating: 3 }),
    ];
    const result = getStagesSummary(reviews);
    expect(result.find(s => s.stage === 'purchase')!.avgStarRating).toBe(2);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx jest __tests__/data/loader.test.ts
```

Expected: FAIL — `Cannot find module '@/data/loader'`

- [ ] **Step 3: Implement src/data/loader.ts**

```typescript
import type { Review, Stage, StageSummary, PainPointSummary, Severity } from './types';
import { STAGE_ORDER, STAGE_LABELS } from './types';

function toSeverity(score: number): Severity {
  if (score >= 7) return 'high';
  if (score >= 4) return 'medium';
  return 'low';
}

function painPointSeverity(count: number, totalNegative: number): Severity {
  const pct = totalNegative > 0 ? count / totalNegative : 0;
  if (pct >= 0.3) return 'high';
  if (pct >= 0.15) return 'medium';
  return 'low';
}

export function computeRawPainScore(reviews: Review[], stage: Stage): number {
  return reviews
    .filter(r => r.stage === stage && r.sentiment === 'negative')
    .reduce((sum, r) => sum + r.helpfulness_count, 0);
}

export function normalizePainScores(
  raw: Record<string, number>
): Record<string, number> {
  const values = Object.values(raw);
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) {
    return Object.fromEntries(Object.keys(raw).map(k => [k, 5]));
  }
  return Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [
      k,
      Math.round(((v - min) / (max - min)) * 100) / 10,
    ])
  );
}

export function getStagesSummary(reviews: Review[]): StageSummary[] {
  const rawScores = Object.fromEntries(
    STAGE_ORDER.map(stage => [stage, computeRawPainScore(reviews, stage)])
  );
  const normalized = normalizePainScores(rawScores);

  return STAGE_ORDER.map(stage => {
    const stageReviews = reviews.filter(r => r.stage === stage);
    const negativeReviews = stageReviews.filter(r => r.sentiment === 'negative');

    const avgStarRating =
      stageReviews.length > 0
        ? Math.round(
            (stageReviews.reduce((s, r) => s + r.star_rating, 0) /
              stageReviews.length) *
              10
          ) / 10
        : 0;

    const painPointMap = new Map<string, Review[]>();
    for (const review of negativeReviews) {
      const existing = painPointMap.get(review.pain_point) ?? [];
      painPointMap.set(review.pain_point, [...existing, review]);
    }

    const totalNegative = negativeReviews.length;
    const painPoints: PainPointSummary[] = Array.from(painPointMap.entries())
      .map(([name, ppReviews]) => ({
        name,
        reviewCount: ppReviews.length,
        severity: painPointSeverity(ppReviews.length, totalNegative),
        topQuotes: [...ppReviews]
          .sort((a, b) => b.helpfulness_count - a.helpfulness_count)
          .slice(0, 3),
      }))
      .sort((a, b) => b.reviewCount - a.reviewCount);

    const painScore = normalized[stage];

    return {
      stage,
      label: STAGE_LABELS[stage],
      painScore,
      severity: toSeverity(painScore),
      reviewCount: stageReviews.length,
      avgStarRating,
      painPoints,
    };
  });
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx jest __tests__/data/loader.test.ts
```

Expected: PASS — 7 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/data/loader.ts __tests__/data/loader.test.ts
git commit -m "feat: add data loader with aggregation logic"
```

---

### Task 5: Sample reviews dataset

**Files:**
- Create: `public/data/reviews.json`

- [ ] **Step 1: Create public/data/reviews.json**

This is a representative sample. Replace with your real dataset — the shape must match exactly.

```json
[
  { "review_id": "r001", "stage": "purchase", "pain_point": "Payment failure", "sentiment": "negative", "star_rating": 1, "quote": "App declined my card three times. Same card worked fine on the website. Lost my 20% discount in the process.", "helpfulness_count": 312, "review_date": "2023-08-14" },
  { "review_id": "r002", "stage": "purchase", "pain_point": "Payment failure", "sentiment": "negative", "star_rating": 1, "quote": "Checkout loop — keeps asking to re-enter payment. Never completes. Had to call the store.", "helpfulness_count": 187, "review_date": "2023-09-02" },
  { "review_id": "r003", "stage": "purchase", "pain_point": "Payment failure", "sentiment": "negative", "star_rating": 1, "quote": "Apple Pay shows as an option then fails every single time.", "helpfulness_count": 140, "review_date": "2024-01-11" },
  { "review_id": "r004", "stage": "purchase", "pain_point": "App crash at checkout", "sentiment": "negative", "star_rating": 1, "quote": "Cart full, hit checkout, app crashes. Fifth time this month.", "helpfulness_count": 289, "review_date": "2023-07-20" },
  { "review_id": "r005", "stage": "purchase", "pain_point": "App crash at checkout", "sentiment": "negative", "star_rating": 2, "quote": "Crashes right when I enter my CVV. Consistent and infuriating.", "helpfulness_count": 201, "review_date": "2023-10-05" },
  { "review_id": "r006", "stage": "purchase", "pain_point": "Promo code not applied", "sentiment": "negative", "star_rating": 2, "quote": "Promo code accepted then silently dropped at the final confirmation screen.", "helpfulness_count": 156, "review_date": "2024-02-14" },
  { "review_id": "r007", "stage": "return_item", "pain_point": "Refund delay", "sentiment": "negative", "star_rating": 1, "quote": "Return initiated 3 weeks ago. App still shows 'processing'. No refund, no update, no help from chat.", "helpfulness_count": 445, "review_date": "2023-11-03" },
  { "review_id": "r008", "stage": "return_item", "pain_point": "Refund delay", "sentiment": "negative", "star_rating": 1, "quote": "14 days after drop-off and the refund is 'pending'. Credit card company had to step in.", "helpfulness_count": 378, "review_date": "2024-03-08" },
  { "review_id": "r009", "stage": "return_item", "pain_point": "Refund delay", "sentiment": "negative", "star_rating": 1, "quote": "They received the item. App confirmed it. Refund: nowhere to be found after 10 days.", "helpfulness_count": 290, "review_date": "2023-12-19" },
  { "review_id": "r010", "stage": "return_item", "pain_point": "Return label printing", "sentiment": "negative", "star_rating": 2, "quote": "QR code for return label doesn't load. Tried 4 browsers and 2 phones.", "helpfulness_count": 198, "review_date": "2024-01-30" },
  { "review_id": "r011", "stage": "return_item", "pain_point": "Return label printing", "sentiment": "negative", "star_rating": 2, "quote": "The label PDF is just blank. In-store return is the only option that works.", "helpfulness_count": 134, "review_date": "2024-02-22" },
  { "review_id": "r012", "stage": "track_order", "pain_point": "Tracking not updating", "sentiment": "negative", "star_rating": 1, "quote": "Order stuck on 'in transit' for 9 days. Delivered 6 days ago. App has no idea.", "helpfulness_count": 367, "review_date": "2023-09-14" },
  { "review_id": "r013", "stage": "track_order", "pain_point": "Tracking not updating", "sentiment": "negative", "star_rating": 2, "quote": "Carrier says delivered. App says processing. Customer service can't explain the disconnect.", "helpfulness_count": 244, "review_date": "2023-10-28" },
  { "review_id": "r014", "stage": "track_order", "pain_point": "Missing delivery notification", "sentiment": "negative", "star_rating": 2, "quote": "Notifications are enabled. Item was delivered and left at the door. Zero notification. Found it by accident.", "helpfulness_count": 189, "review_date": "2024-01-07" },
  { "review_id": "r015", "stage": "receive_delivery", "pain_point": "Wrong item delivered", "sentiment": "negative", "star_rating": 1, "quote": "Ordered a 10-gallon water heater. Received a box of caulk. App offers no way to report this directly.", "helpfulness_count": 412, "review_date": "2023-08-30" },
  { "review_id": "r016", "stage": "receive_delivery", "pain_point": "Damaged item", "sentiment": "negative", "star_rating": 1, "quote": "Tile arrived smashed. Photo upload for damage claims crashes on submit every time.", "helpfulness_count": 276, "review_date": "2023-11-15" },
  { "review_id": "r017", "stage": "receive_delivery", "pain_point": "Damaged item", "sentiment": "negative", "star_rating": 2, "quote": "Lumber warped badly. The damage report form in the app won't let me attach more than one photo.", "helpfulness_count": 143, "review_date": "2024-02-03" },
  { "review_id": "r018", "stage": "search_browse", "pain_point": "Search returns irrelevant results", "sentiment": "negative", "star_rating": 2, "quote": "Searched 'cordless drill DeWalt 20V' and got results for paint rollers. Website search is 10x better.", "helpfulness_count": 201, "review_date": "2023-07-11" },
  { "review_id": "r019", "stage": "search_browse", "pain_point": "Search returns irrelevant results", "sentiment": "negative", "star_rating": 2, "quote": "Filters don't stick. Apply brand filter, tap a product, hit back — filters reset every time.", "helpfulness_count": 167, "review_date": "2023-09-25" },
  { "review_id": "r020", "stage": "search_browse", "pain_point": "Out of stock not shown", "sentiment": "negative", "star_rating": 2, "quote": "App shows item in stock at my store. Drive 20 minutes. Out of stock. This has happened three times.", "helpfulness_count": 388, "review_date": "2024-01-19" },
  { "review_id": "r021", "stage": "pickup_item", "pain_point": "Ready for pickup notification delayed", "sentiment": "negative", "star_rating": 2, "quote": "Got 'ready for pickup' notification 3 hours after I'd already driven there and waited.", "helpfulness_count": 156, "review_date": "2023-10-12" },
  { "review_id": "r022", "stage": "pickup_item", "pain_point": "Barcode not scanning", "sentiment": "negative", "star_rating": 2, "quote": "App barcode for pickup counter wouldn't scan. Associate had to look up my order manually. 15 minute wait.", "helpfulness_count": 134, "review_date": "2024-03-01" },
  { "review_id": "r023", "stage": "cancel_item", "pain_point": "Cannot cancel in app", "sentiment": "negative", "star_rating": 1, "quote": "Order placed 4 minutes ago. App shows no cancel option. Had to call and wait 25 minutes on hold.", "helpfulness_count": 223, "review_date": "2023-12-05" },
  { "review_id": "r024", "stage": "cancel_item", "pain_point": "Cancellation not confirmed", "sentiment": "negative", "star_rating": 2, "quote": "Cancelled through the app. Got a confirmation email. Item shipped anyway. Now dealing with a return.", "helpfulness_count": 178, "review_date": "2024-02-10" },
  { "review_id": "r025", "stage": "login", "pain_point": "Biometric login fails", "sentiment": "negative", "star_rating": 2, "quote": "Face ID worked for a week then stopped. Password login works but I have to re-enable Face ID every update.", "helpfulness_count": 134, "review_date": "2023-08-22" },
  { "review_id": "r026", "stage": "login", "pain_point": "Logged out randomly", "sentiment": "negative", "star_rating": 2, "quote": "Logged out mid-session three times in one week. Lost my cart each time.", "helpfulness_count": 98, "review_date": "2024-01-14" },
  { "review_id": "r027", "stage": "plan", "pain_point": "Project list sync issues", "sentiment": "negative", "star_rating": 2, "quote": "Added items to my project list on desktop. App shows the list as empty. Logged out and back in — still empty.", "helpfulness_count": 89, "review_date": "2023-11-08" },
  { "review_id": "r028", "stage": "use_item", "pain_point": "Product manual not available", "sentiment": "negative", "star_rating": 2, "quote": "Bought a Ridgid tool. App has no manual, no video, no support docs. Just a link to a 404.", "helpfulness_count": 67, "review_date": "2024-02-28" },
  { "review_id": "r029", "stage": "purchase", "pain_point": "Payment failure", "sentiment": "negative", "star_rating": 1, "quote": "Store credit card wouldn't process in app. Works in store. Developer, please fix this.", "helpfulness_count": 122, "review_date": "2024-03-15" },
  { "review_id": "r030", "stage": "search_browse", "pain_point": "Out of stock not shown", "sentiment": "negative", "star_rating": 1, "quote": "Store inventory is wrong constantly. Someone needs to fix the real-time sync.", "helpfulness_count": 211, "review_date": "2023-08-05" },
  { "review_id": "r031", "stage": "purchase", "pain_point": "App crash at checkout", "sentiment": "negative", "star_rating": 1, "quote": "Crashed at payment step. Order went through anyway — got charged but no confirmation. Terrifying.", "helpfulness_count": 334, "review_date": "2023-06-28" },
  { "review_id": "r032", "stage": "track_order", "pain_point": "Tracking not updating", "sentiment": "negative", "star_rating": 1, "quote": "Three orders, all showing the same stuck status. This is a systemic problem.", "helpfulness_count": 178, "review_date": "2024-02-20" },
  { "review_id": "r033", "stage": "return_item", "pain_point": "In-store easy", "sentiment": "positive", "star_rating": 5, "quote": "Couldn't return via app so went in store. Associate handled it in 2 minutes. Staff are great — app is the problem.", "helpfulness_count": 203, "review_date": "2023-10-18" },
  { "review_id": "r034", "stage": "plan", "pain_point": "Lists work well", "sentiment": "positive", "star_rating": 4, "quote": "Love being able to build a project list and share it. Saved me a lot of time on a bathroom remodel.", "helpfulness_count": 145, "review_date": "2024-01-25" },
  { "review_id": "r035", "stage": "use_item", "pain_point": "How-to videos helpful", "sentiment": "positive", "star_rating": 5, "quote": "The in-app how-to videos for installation are genuinely useful. Rare for a hardware store app.", "helpfulness_count": 98, "review_date": "2023-12-10" }
]
```

- [ ] **Step 2: Commit**

```bash
git add public/data/reviews.json
git commit -m "feat: add sample reviews dataset"
```

---

### Task 6: HeroChart component

**Files:**
- Create: `src/components/HeroChart.tsx`
- Create: `src/components/HeroChart.module.css`

- [ ] **Step 1: Create HeroChart.module.css**

```css
.container {
  position: relative;
  width: 100%;
}

.tooltip {
  position: absolute;
  transform: translate(-50%, -100%);
  background: var(--color-text-primary);
  color: var(--color-surface);
  padding: 6px 10px;
  border-radius: 4px;
  pointer-events: none;
  white-space: nowrap;
  font-size: 12px;
  z-index: 10;
  margin-top: -8px;
}

.tooltipStage {
  font-weight: 600;
  margin-bottom: 2px;
}

.tooltipMeta {
  opacity: 0.75;
  font-size: 11px;
}
```

- [ ] **Step 2: Create HeroChart.tsx**

```tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { StageSummary, Stage } from '@/data/types';
import { STAGE_ORDER } from '@/data/types';
import styles from './HeroChart.module.css';

type TooltipState = { x: number; y: number; stage: StageSummary } | null;

type Props = {
  stages: StageSummary[];
  selectedStage: Stage | null;
  onSelect: (stage: Stage | null) => void;
};

const MARGIN = { top: 20, right: 24, bottom: 52, left: 52 };
const HEIGHT = 280;

function barColor(score: number): string {
  if (score >= 7) return 'var(--color-pain-high)';
  if (score >= 4) return 'var(--color-pain-medium)';
  return 'var(--color-pain-low)';
}

export default function HeroChart({ stages, selectedStage, onSelect }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const totalWidth = containerRef.current.getBoundingClientRect().width;
    const width = totalWidth - MARGIN.left - MARGIN.right;
    const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('width', totalWidth).attr('height', HEIGHT);

    const g = svg
      .append('g')
      .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    const stageMap = new Map(stages.map(s => [s.stage, s]));

    const x = d3
      .scaleBand()
      .domain(STAGE_ORDER)
      .range([0, width])
      .paddingInner(0.28)
      .paddingOuter(0.1);

    const y = d3.scaleLinear().domain([0, 10]).range([innerHeight, 0]).nice();

    g.append('g')
      .call(d3.axisLeft(y).ticks(5).tickSize(0))
      .call(sel => sel.select('.domain').remove())
      .call(sel =>
        sel
          .selectAll('.tick text')
          .attr('fill', 'var(--color-text-label)')
          .attr('font-size', '11px')
          .attr('dx', '-4px')
      );

    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerHeight / 2)
      .attr('y', -40)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-label)')
      .attr('font-size', '11px')
      .text('Pain Score');

    g.selectAll('.bar')
      .data(STAGE_ORDER)
      .join('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d) ?? 0)
      .attr('y', d => y(stageMap.get(d)?.painScore ?? 0))
      .attr('width', x.bandwidth())
      .attr('height', d => innerHeight - y(stageMap.get(d)?.painScore ?? 0))
      .attr('rx', 3)
      .attr('fill', d => barColor(stageMap.get(d)?.painScore ?? 0))
      .attr('stroke', d => (d === selectedStage ? 'var(--color-text-primary)' : 'none'))
      .attr('stroke-width', 2)
      .attr('opacity', d => (selectedStage && d !== selectedStage ? 0.35 : 1))
      .style('cursor', 'pointer')
      .on('click', (_event, d) => onSelect(d === selectedStage ? null : d))
      .on('mouseenter', (event, d) => {
        const stage = stageMap.get(d);
        if (!stage) return;
        const rect = (event.target as SVGRectElement).getBoundingClientRect();
        const container = containerRef.current!.getBoundingClientRect();
        setTooltip({
          x: rect.left - container.left + rect.width / 2,
          y: rect.top - container.top,
          stage,
        });
      })
      .on('mouseleave', () => setTooltip(null));

    g.selectAll('.x-label')
      .data(STAGE_ORDER)
      .join('text')
      .attr('class', 'x-label')
      .attr('x', d => (x(d) ?? 0) + x.bandwidth() / 2)
      .attr('y', innerHeight + 18)
      .attr('text-anchor', 'middle')
      .attr('fill', d =>
        d === selectedStage
          ? 'var(--color-text-primary)'
          : 'var(--color-text-label)'
      )
      .attr('font-size', '10px')
      .attr('font-weight', d => (d === selectedStage ? '600' : '400'))
      .text(d => stageMap.get(d)?.label.split(' ')[0] ?? d);
  }, [stages, selectedStage, onSelect]);

  return (
    <div ref={containerRef} className={styles.container}>
      <svg ref={svgRef} aria-label="Pain score by journey stage" role="img" />
      {tooltip && (
        <div
          className={styles.tooltip}
          style={{ left: tooltip.x, top: tooltip.y }}
          aria-hidden="true"
        >
          <div className={styles.tooltipStage}>{tooltip.stage.label}</div>
          <div className={styles.tooltipMeta}>
            {tooltip.stage.reviewCount.toLocaleString()} reviews &middot; avg{' '}
            {tooltip.stage.avgStarRating}★
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/HeroChart.tsx src/components/HeroChart.module.css
git commit -m "feat: add HeroChart D3 bar chart component"
```

---

### Task 7: DrillDownPanel with tests

**Files:**
- Create: `src/components/DrillDownPanel.tsx`
- Create: `src/components/DrillDownPanel.module.css`
- Create: `__tests__/components/DrillDownPanel.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/DrillDownPanel.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DrillDownPanel from '@/components/DrillDownPanel';
import type { StageSummary } from '@/data/types';

const mockStage: StageSummary = {
  stage: 'purchase',
  label: 'Purchase',
  painScore: 9.5,
  severity: 'high',
  reviewCount: 2847,
  avgStarRating: 1.8,
  painPoints: [
    {
      name: 'Payment failure',
      reviewCount: 5,
      severity: 'high',
      topQuotes: [
        {
          review_id: 'r1',
          stage: 'purchase',
          pain_point: 'Payment failure',
          sentiment: 'negative',
          star_rating: 1,
          quote: 'App declined my card.',
          helpfulness_count: 312,
          review_date: '2023-08-14',
        },
      ],
    },
  ],
};

describe('DrillDownPanel', () => {
  it('renders nothing when stage is null', () => {
    const { container } = render(
      <DrillDownPanel
        stage={null}
        selectedPainPoint={null}
        onSelectPainPoint={jest.fn()}
        onClose={jest.fn()}
      />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders stage label and review count when stage is provided', () => {
    render(
      <DrillDownPanel
        stage={mockStage}
        selectedPainPoint={null}
        onSelectPainPoint={jest.fn()}
        onClose={jest.fn()}
      />
    );
    expect(screen.getByText(/Purchase/)).toBeInTheDocument();
    expect(screen.getByText(/2,847/)).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    const onClose = jest.fn();
    render(
      <DrillDownPanel
        stage={mockStage}
        selectedPainPoint={null}
        onSelectPainPoint={jest.fn()}
        onClose={onClose}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx jest __tests__/components/DrillDownPanel.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create DrillDownPanel.module.css**

```css
.panel {
  margin-top: 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: var(--shadow-panel);
  overflow: hidden;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px 20px;
  border-bottom: 1px solid var(--color-border);
}

.headerLabel {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--color-pain-high);
  text-transform: uppercase;
  margin-bottom: 4px;
}

.headerMeta {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text-primary);
}

.closeButton {
  font-size: 16px;
  color: var(--color-text-label);
  padding: 4px;
  line-height: 1;
}

.closeButton:hover {
  color: var(--color-text-primary);
}

.body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
}
```

- [ ] **Step 4: Create DrillDownPanel.tsx**

```tsx
import type { StageSummary } from '@/data/types';
import PainPointList from './PainPointList';
import QuoteList from './QuoteList';
import styles from './DrillDownPanel.module.css';

type Props = {
  stage: StageSummary | null;
  selectedPainPoint: string | null;
  onSelectPainPoint: (name: string | null) => void;
  onClose: () => void;
};

const SEVERITY_LABELS: Record<string, string> = {
  high: 'HIGH PAIN',
  medium: 'MEDIUM PAIN',
  low: 'LOW PAIN',
};

export default function DrillDownPanel({
  stage,
  selectedPainPoint,
  onSelectPainPoint,
  onClose,
}: Props) {
  if (!stage) return null;

  const activePainPoint =
    stage.painPoints.find(p => p.name === selectedPainPoint) ??
    stage.painPoints[0];

  return (
    <div className={styles.panel} role="region" aria-label={`${stage.label} details`}>
      <div className={styles.header}>
        <div>
          <div className={styles.headerLabel}>
            {stage.label} · {SEVERITY_LABELS[stage.severity]}
          </div>
          <div className={styles.headerMeta}>
            {stage.reviewCount.toLocaleString()} reviews · avg {stage.avgStarRating}★
          </div>
        </div>
        <button onClick={onClose} aria-label="Close panel" className={styles.closeButton}>
          ✕
        </button>
      </div>
      <div className={styles.body}>
        <PainPointList
          painPoints={stage.painPoints}
          selectedPainPoint={selectedPainPoint ?? activePainPoint?.name ?? null}
          onSelect={onSelectPainPoint}
        />
        <QuoteList quotes={activePainPoint?.topQuotes ?? []} />
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
npx jest __tests__/components/DrillDownPanel.test.tsx
```

Expected: PASS — 3 tests passing.

- [ ] **Step 6: Commit**

```bash
git add src/components/DrillDownPanel.tsx src/components/DrillDownPanel.module.css __tests__/components/DrillDownPanel.test.tsx
git commit -m "feat: add DrillDownPanel component"
```

---

### Task 8: PainPointList with tests

**Files:**
- Create: `src/components/PainPointList.tsx`
- Create: `src/components/PainPointList.module.css`
- Create: `__tests__/components/PainPointList.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/PainPointList.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PainPointList from '@/components/PainPointList';
import type { PainPointSummary } from '@/data/types';

const painPoints: PainPointSummary[] = [
  { name: 'Payment failure', reviewCount: 5, severity: 'high', topQuotes: [] },
  { name: 'App crash', reviewCount: 3, severity: 'medium', topQuotes: [] },
];

describe('PainPointList', () => {
  it('renders one row per pain point', () => {
    render(
      <PainPointList
        painPoints={painPoints}
        selectedPainPoint={null}
        onSelect={jest.fn()}
      />
    );
    expect(screen.getByText('Payment failure')).toBeInTheDocument();
    expect(screen.getByText('App crash')).toBeInTheDocument();
  });

  it('calls onSelect with pain point name when row is clicked', async () => {
    const onSelect = jest.fn();
    render(
      <PainPointList
        painPoints={painPoints}
        selectedPainPoint={null}
        onSelect={onSelect}
      />
    );
    await userEvent.click(screen.getByText('App crash'));
    expect(onSelect).toHaveBeenCalledWith('App crash');
  });

  it('marks selected row as pressed', () => {
    render(
      <PainPointList
        painPoints={painPoints}
        selectedPainPoint="Payment failure"
        onSelect={jest.fn()}
      />
    );
    const button = screen.getByRole('button', { name: /Payment failure/i });
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx jest __tests__/components/PainPointList.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create PainPointList.module.css**

```css
.list {
  padding: 20px;
  border-right: 1px solid var(--color-border);
}

.listLabel {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--color-text-label);
  text-transform: uppercase;
  margin-bottom: 12px;
}

.row {
  display: block;
  width: 100%;
  text-align: left;
  padding: 8px 10px;
  border-radius: 4px;
  border-left: 3px solid transparent;
  margin-bottom: 4px;
  transition: background 0.1s;
}

.row:hover {
  background: var(--color-bg);
}

.row[aria-pressed='true'] {
  background: var(--color-bg);
}

.row[data-severity='high'] { border-left-color: var(--color-pain-high); }
.row[data-severity='medium'] { border-left-color: var(--color-pain-medium); }
.row[data-severity='low'] { border-left-color: #cbd5e1; }

.rowLabel {
  font-size: 13px;
  color: var(--color-text-primary);
  margin-bottom: 4px;
}

.barRow {
  display: flex;
  align-items: center;
  gap: 8px;
}

.bar {
  height: 4px;
  border-radius: 2px;
  background: var(--color-text-label);
  min-width: 4px;
}

.row[data-severity='high'] .bar { background: var(--color-pain-high); }
.row[data-severity='medium'] .bar { background: var(--color-pain-medium); }

.count {
  font-size: 11px;
  color: var(--color-text-label);
}
```

- [ ] **Step 4: Create PainPointList.tsx**

```tsx
import type { PainPointSummary } from '@/data/types';
import styles from './PainPointList.module.css';

type Props = {
  painPoints: PainPointSummary[];
  selectedPainPoint: string | null;
  onSelect: (name: string | null) => void;
};

const MAX_BAR_PX = 160;

export default function PainPointList({ painPoints, selectedPainPoint, onSelect }: Props) {
  const maxCount = Math.max(...painPoints.map(p => p.reviewCount), 1);

  return (
    <div className={styles.list}>
      <div className={styles.listLabel}>Top Pain Points</div>
      {painPoints.map(point => (
        <button
          key={point.name}
          className={styles.row}
          data-severity={point.severity}
          aria-pressed={point.name === selectedPainPoint}
          onClick={() =>
            onSelect(point.name === selectedPainPoint ? null : point.name)
          }
        >
          <div className={styles.rowLabel}>{point.name}</div>
          <div className={styles.barRow}>
            <div
              className={styles.bar}
              style={{
                width: `${(point.reviewCount / maxCount) * MAX_BAR_PX}px`,
              }}
            />
            <span className={styles.count}>{point.reviewCount}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
npx jest __tests__/components/PainPointList.test.tsx
```

Expected: PASS — 3 tests passing.

- [ ] **Step 6: Commit**

```bash
git add src/components/PainPointList.tsx src/components/PainPointList.module.css __tests__/components/PainPointList.test.tsx
git commit -m "feat: add PainPointList component"
```

---

### Task 9: QuoteList with tests

**Files:**
- Create: `src/components/QuoteList.tsx`
- Create: `src/components/QuoteList.module.css`
- Create: `__tests__/components/QuoteList.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/QuoteList.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import QuoteList from '@/components/QuoteList';
import type { Review } from '@/data/types';

const quotes: Review[] = [
  {
    review_id: 'r1',
    stage: 'purchase',
    pain_point: 'Payment failure',
    sentiment: 'negative',
    star_rating: 1,
    quote: 'App declined my card three times.',
    helpfulness_count: 312,
    review_date: '2023-08-14',
  },
  {
    review_id: 'r2',
    stage: 'purchase',
    pain_point: 'Payment failure',
    sentiment: 'negative',
    star_rating: 2,
    quote: 'Checkout loop never completes.',
    helpfulness_count: 187,
    review_date: '2023-09-02',
  },
];

describe('QuoteList', () => {
  it('renders all provided quotes', () => {
    render(<QuoteList quotes={quotes} />);
    expect(screen.getByText(/App declined my card/)).toBeInTheDocument();
    expect(screen.getByText(/Checkout loop/)).toBeInTheDocument();
  });

  it('renders helpfulness count for each quote', () => {
    render(<QuoteList quotes={quotes} />);
    expect(screen.getByText(/312/)).toBeInTheDocument();
    expect(screen.getByText(/187/)).toBeInTheDocument();
  });

  it('renders star rating as accessible text', () => {
    render(<QuoteList quotes={quotes} />);
    expect(screen.getByLabelText('1 out of 5 stars')).toBeInTheDocument();
  });

  it('renders empty state when no quotes provided', () => {
    render(<QuoteList quotes={[]} />);
    expect(screen.getByText(/no quotes/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx jest __tests__/components/QuoteList.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create QuoteList.module.css**

```css
.list {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.listLabel {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--color-text-label);
  text-transform: uppercase;
  margin-bottom: 0;
}

.card {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 12px 14px;
}

.quote {
  font-size: 13px;
  font-style: italic;
  color: var(--color-text-secondary);
  line-height: 1.55;
  margin-bottom: 8px;
}

.meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--color-text-label);
}

.stars {
  letter-spacing: 1px;
  color: #f59e0b;
}

.empty {
  font-size: 13px;
  color: var(--color-text-label);
  font-style: italic;
}
```

- [ ] **Step 4: Create QuoteList.tsx**

```tsx
import type { Review } from '@/data/types';
import styles from './QuoteList.module.css';

type Props = { quotes: Review[] };

function Stars({ rating }: { rating: number }) {
  return (
    <span
      className={styles.stars}
      aria-label={`${rating} out of 5 stars`}
    >
      {'★'.repeat(rating)}
      {'☆'.repeat(5 - rating)}
    </span>
  );
}

export default function QuoteList({ quotes }: Props) {
  return (
    <div className={styles.list}>
      <div className={styles.listLabel}>Top Quotes</div>
      {quotes.length === 0 && (
        <div className={styles.empty}>No quotes available.</div>
      )}
      {quotes.map(review => (
        <div key={review.review_id} className={styles.card}>
          <blockquote className={styles.quote}>"{review.quote}"</blockquote>
          <div className={styles.meta}>
            <Stars rating={review.star_rating} />
            <span>👍 {review.helpfulness_count.toLocaleString()} found helpful</span>
          </div>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
npx jest __tests__/components/QuoteList.test.tsx
```

Expected: PASS — 4 tests passing.

- [ ] **Step 6: Commit**

```bash
git add src/components/QuoteList.tsx src/components/QuoteList.module.css __tests__/components/QuoteList.test.tsx
git commit -m "feat: add QuoteList component"
```

---

### Task 10: InteractiveViz and Nav

**Files:**
- Create: `src/components/InteractiveViz.tsx`
- Create: `src/components/InteractiveViz.module.css`
- Create: `src/components/Nav.tsx`
- Create: `src/components/Nav.module.css`

- [ ] **Step 1: Create InteractiveViz.module.css**

```css
.section {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 24px 48px;
}
```

- [ ] **Step 2: Create InteractiveViz.tsx**

```tsx
'use client';

import { useState, useCallback } from 'react';
import type { StageSummary, Stage } from '@/data/types';
import HeroChart from './HeroChart';
import DrillDownPanel from './DrillDownPanel';
import styles from './InteractiveViz.module.css';

type Props = { stages: StageSummary[] };

export default function InteractiveViz({ stages }: Props) {
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const [selectedPainPoint, setSelectedPainPoint] = useState<string | null>(null);

  const selectedStageSummary =
    stages.find(s => s.stage === selectedStage) ?? null;

  const handleSelectStage = useCallback((stage: Stage | null) => {
    setSelectedStage(stage);
    setSelectedPainPoint(null);
  }, []);

  return (
    <section className={styles.section}>
      <HeroChart
        stages={stages}
        selectedStage={selectedStage}
        onSelect={handleSelectStage}
      />
      <DrillDownPanel
        stage={selectedStageSummary}
        selectedPainPoint={selectedPainPoint}
        onSelectPainPoint={setSelectedPainPoint}
        onClose={() => handleSelectStage(null)}
      />
    </section>
  );
}
```

- [ ] **Step 3: Create Nav.module.css**

```css
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid var(--color-border);
  max-width: 1100px;
  margin: 0 auto;
}

.name {
  font-weight: 700;
  font-size: 15px;
  color: var(--color-text-primary);
}

.links {
  display: flex;
  gap: 24px;
}

.links a {
  font-size: 14px;
  color: var(--color-text-secondary);
  text-decoration: none;
}

.links a:hover {
  color: var(--color-text-primary);
}
```

- [ ] **Step 4: Create Nav.tsx**

Replace `Your Name` and the mailto with your actual details.

```tsx
import styles from './Nav.module.css';

export default function Nav() {
  return (
    <nav className={styles.nav}>
      <span className={styles.name}>Your Name</span>
      <div className={styles.links}>
        <a href="/">Work</a>
        <a href="/about">About</a>
        <a href="mailto:you@example.com">Contact</a>
      </div>
    </nav>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add src/components/InteractiveViz.tsx src/components/InteractiveViz.module.css src/components/Nav.tsx src/components/Nav.module.css
git commit -m "feat: add InteractiveViz client wrapper and Nav"
```

---

### Task 11: Page assembly and build verification

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`
- Create: `src/app/page.module.css`

- [ ] **Step 1: Replace src/app/layout.tsx**

```tsx
import type { Metadata } from 'next';
import Nav from '@/components/Nav';
import './globals.css';

export const metadata: Metadata = {
  title: 'Your Name — Portfolio',
  description: 'Interactive analysis of Home Depot app reviews across the customer journey',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main>{children}</main>
        <footer
          style={{
            textAlign: 'center',
            padding: '32px 24px',
            fontSize: '12px',
            color: 'var(--color-text-label)',
            borderTop: '1px solid var(--color-border)',
          }}
        >
          Your Name · 2026 ·{' '}
          <a
            href="/methodology"
            style={{ color: 'var(--color-text-label)', textDecoration: 'underline' }}
          >
            Methodology
          </a>
        </footer>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Create src/app/page.module.css**

```css
.page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 24px;
}

.intro {
  padding: 40px 0 32px;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 32px;
}

.intro h1 {
  font-size: 28px;
  font-weight: 700;
  color: var(--color-text-primary);
  margin-bottom: 8px;
  line-height: 1.2;
}

.intro p {
  font-size: 15px;
  color: var(--color-text-secondary);
}
```

- [ ] **Step 3: Replace src/app/page.tsx**

```tsx
import reviews from '../../public/data/reviews.json';
import { getStagesSummary } from '@/data/loader';
import InteractiveViz from '@/components/InteractiveViz';
import type { Review } from '@/data/types';
import styles from './page.module.css';

export default function Home() {
  const stages = getStagesSummary(reviews as Review[]);

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <h1>Where do Home Depot customers get stuck?</h1>
        <p>
          An analysis of {reviews.length.toLocaleString()}+ App Store reviews
          mapped to 11 customer journey stages.
        </p>
      </div>
      <InteractiveViz stages={stages} />
    </div>
  );
}
```

- [ ] **Step 4: Run full test suite**

```bash
npx jest
```

Expected: All tests pass.

- [ ] **Step 5: Run dev server and verify the page**

```bash
npm run dev
```

Open http://localhost:3000. Verify:
- Bar chart renders with 11 bars in journey order
- Hover shows tooltip with stage name + review count
- Click a bar opens the drill-down panel
- Pain point rows are clickable and filter quotes
- Click ✕ closes the panel
- Click same bar again deselects it

- [ ] **Step 6: Build for static export**

```bash
npm run build
```

Expected: `Export successful`. Output in `out/`.

- [ ] **Step 7: Replace real data**

Replace `public/data/reviews.json` with your actual dataset. Each record must include `star_rating: 1 | 2 | 3 | 4 | 5`. Re-run `npm run build` to verify.

- [ ] **Step 8: Final commit**

```bash
git add src/app/layout.tsx src/app/page.tsx src/app/page.module.css
git commit -m "feat: assemble page and verify static build"
```
