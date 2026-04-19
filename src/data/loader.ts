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
