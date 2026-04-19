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
