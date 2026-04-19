'use client';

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
    <div className={styles.list} role="group" aria-labelledby="pain-point-list-label">
      <div id="pain-point-list-label" className={styles.listLabel}>Top Pain Points</div>
      {painPoints.map(point => (
        <button
          type="button"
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
