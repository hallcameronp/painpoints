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

export const STAGE_SHORT_LABELS: Record<Stage, string> = {
  login: 'Login',
  search_browse: 'Search',
  plan: 'Plan',
  purchase: 'Purchase',
  receive_delivery: 'Delivery',
  pickup_item: 'Pickup',
  track_order: 'Track',
  return_item: 'Return',
  cancel_item: 'Cancel',
  use_item: 'Use',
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
