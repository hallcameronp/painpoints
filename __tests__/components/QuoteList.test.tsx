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
