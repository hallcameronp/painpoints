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
