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
