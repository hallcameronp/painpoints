'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { StageSummary, Stage } from '@/data/types';
import { STAGE_ORDER, STAGE_SHORT_LABELS } from '@/data/types';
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
        const container = containerRef.current;
        if (!container) return;
        const containerRect = container.getBoundingClientRect();
        setTooltip({
          x: rect.left - containerRect.left + rect.width / 2,
          y: rect.top - containerRect.top,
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
      .text(d => STAGE_SHORT_LABELS[d]);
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
