import { motion } from 'framer-motion';
import { useI18n } from '../../../core/i18n';
import { QuickSortStep } from './types';

interface Props {
  step: QuickSortStep;
}

export function QuickSortRenderer({ step }: Props) {
  const { locale } = useI18n();
  const maxVal = Math.max(...step.items.map((i) => i.value), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, width: '100%' }}>
      {/* Active Subarray & Recursion Depth Header */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 26, flexWrap: 'wrap' }}>
        {step.activeRange && (
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
              background: 'var(--vt-accent-soft)',
              color: 'var(--vt-accent)',
              border: '1px solid var(--vt-accent)',
            }}
          >
            {locale === 'vi' ? 'Đoạn phân hoạch:' : 'Active Range:'} [{step.activeRange[0]}..{step.activeRange[1]}]
          </span>
        )}
        {step.depth > 0 && (
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              background: 'var(--vt-surface-2)',
              color: 'var(--vt-text-muted)',
              border: '1px solid var(--vt-border-strong)',
            }}
          >
            {locale === 'vi' ? `Độ sâu đệ quy: ${step.depth}` : `Recursion Depth: ${step.depth}`}
          </span>
        )}
      </div>

      {/* Responsive Bars */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 12,
          height: 215,
          width: '100%',
          maxWidth: 780,
        }}
      >
        {step.items.map((item, idx) => {
          const isSwapped = step.swappedIndices.includes(idx);
          const isPivot = step.pivotIndex === idx;
          const isJ = step.jIndex === idx;
          const isI = step.iIndex === idx;
          const isSorted = step.sortedIndices.includes(idx);
          const inRange =
            step.activeRange !== null &&
            idx >= step.activeRange[0] &&
            idx <= step.activeRange[1];

          let bg = '#475569';
          let tag = '';
          if (isSwapped) {
            bg = '#ef4444';
            tag = 'SWAP';
          } else if (isPivot) {
            bg = '#8b5cf6';
            tag = 'PIVOT';
          } else if (isJ) {
            bg = '#f59e0b';
            tag = 'j';
          } else if (isI) {
            bg = '#38bdf8';
            tag = 'i';
          } else if (isSorted) {
            bg = '#10b981';
            tag = '✓';
          }

          const barHeight = Math.max(42, Math.round((item.value / maxVal) * 160));
          const dimmed = step.activeRange !== null && !inRange && !isSorted;

          return (
            <div
              key={item.id}
              style={{
                flex: '1 1 0',
                maxWidth: 56,
                minWidth: 34,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                opacity: dimmed ? 0.42 : 1,
                transition: 'opacity 0.2s ease',
              }}
            >
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                style={{
                  width: '100%',
                  height: barHeight,
                  borderRadius: 10,
                  background: bg,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  paddingBottom: 8,
                  fontWeight: 700,
                  fontSize: 15,
                  color: '#ffffff',
                  outline: inRange && !isPivot && !isSwapped && !isJ ? '2px solid rgba(56, 189, 248, 0.35)' : 'none',
                  boxShadow: isPivot || isSwapped ? `0 0 16px ${bg}80` : 'none',
                }}
              >
                {item.value}
              </motion.div>
              <span style={{ fontSize: 10.5, fontWeight: 700, height: 14, color: bg }}>
                {tag}
              </span>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', fontSize: 12, color: 'var(--vt-text-muted)' }}>
        <span><b style={{ color: '#8b5cf6' }}>■</b> Pivot</span>
        <span><b style={{ color: '#38bdf8' }}>■</b> {locale === 'vi' ? 'Mốc i (<= Pivot)' : 'Pointer i (<= Pivot)'}</span>
        <span><b style={{ color: '#f59e0b' }}>■</b> {locale === 'vi' ? 'Đang quét j' : 'Scanning j'}</span>
        <span><b style={{ color: '#ef4444' }}>■</b> {locale === 'vi' ? 'Hoán đổi' : 'Swapped'}</span>
        <span><b style={{ color: '#10b981' }}>■</b> {locale === 'vi' ? 'Đã cố định' : 'Sorted'}</span>
      </div>
    </div>
  );
}
