'use client';

import type { Severity, StageSummary } from '@/data/types';
import PainPointList from './PainPointList';
import QuoteList from './QuoteList';
import styles from './DrillDownPanel.module.css';

type Props = {
  stage: StageSummary | null;
  selectedPainPoint: string | null;
  onSelectPainPoint: (name: string | null) => void;
  onClose: () => void;
};

const SEVERITY_LABELS: Record<Severity, string> = {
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

  const resolvedPainPointName =
    stage.painPoints.find(p => p.name === selectedPainPoint)?.name ??
    stage.painPoints[0]?.name ??
    null;

  const activePainPoint = stage.painPoints.find(p => p.name === resolvedPainPointName);

  return (
    <div className={styles.panel} role="region" aria-label={`${stage.label} details`}>
      <div className={styles.header}>
        <div className={`${styles.headerLabel} ${styles[`severity_${stage.severity}`]}`}>
          {stage.label} · {SEVERITY_LABELS[stage.severity]}
        </div>
        <div className={styles.headerMeta}>
          {stage.reviewCount.toLocaleString()} reviews · avg {stage.avgStarRating.toFixed(1)}<span aria-hidden="true">★</span>
        </div>
        <button type="button" onClick={onClose} aria-label="Close panel" className={styles.closeButton}>
          <span aria-hidden="true">✕</span>
        </button>
      </div>
      <div className={styles.body}>
        <PainPointList
          painPoints={stage.painPoints}
          selectedPainPoint={resolvedPainPointName}
          onSelect={onSelectPainPoint}
        />
        <QuoteList quotes={activePainPoint?.topQuotes ?? []} />
      </div>
    </div>
  );
}
