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
