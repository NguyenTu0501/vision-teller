import { motion } from 'framer-motion';
import { useI18n } from '../../../core/i18n';
import { QuickSortStep } from './types';

interface Props {
  step: QuickSortStep;
}

export function QuickSortRenderer({ step }: Props) {
  const { locale } = useI18n();
  const maxVal = Math.max(...step.items.map((i) => i.value), 1);
  const dropOffset = Math.min(step.depth, 3) * 26;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, width: '100%' }}>
      {/* Active Subarray & Recursion Depth Header */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 28, flexWrap: 'wrap' }}>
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
            {locale === 'vi' ? 'Đoạn đang phân hoạch:' : 'Partitioning Range:'} [{step.activeRange[0]}..{step.activeRange[1]}]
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
            {locale === 'vi' ? `Tầng đệ quy: ${step.depth}` : `Depth Level: ${step.depth}`}
          </span>
        )}
      </div>

      {/* Depth-Aware Bars Stage */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 12,
          height: 270,
          paddingBottom: 88,
          width: '100%',
          maxWidth: 780,
        }}
      >
        {/* Main Array Baseline */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 86,
            borderBottom: '1px dashed var(--vt-border-strong)',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: 4,
              top: -16,
              fontSize: 10,
              fontWeight: 600,
              color: 'var(--vt-text-muted)',
              opacity: 0.75,
            }}
          >
            {locale === 'vi' ? 'Mảng chính' : 'Main Array'}
          </span>
        </div>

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
            tag = isSorted ? 'PIVOT ✓' : 'PIVOT';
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

          const barHeight = Math.max(38, Math.round((item.value / maxVal) * 140));
          const isDropped = inRange && !isSorted && step.depth > 0;
          const dimmed = step.activeRange !== null && !inRange && !isSorted;

          return (
            <motion.div
              key={item.id}
              layout
              animate={{
                y: isDropped ? dropOffset : 0,
                opacity: dimmed ? 0.38 : 1,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              style={{
                flex: '1 1 0',
                maxWidth: 56,
                minWidth: 34,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 5,
                zIndex: isDropped ? 2 : 1,
              }}
            >
              <div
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
                  outline: isDropped && !isPivot && !isSwapped && !isJ ? '2px solid rgba(56, 189, 248, 0.45)' : 'none',
                  boxShadow: isDropped
                    ? `0 10px 20px rgba(2, 6, 23, 0.35), 0 0 14px ${bg}55`
                    : isSorted
                      ? '0 0 10px rgba(16, 185, 129, 0.25)'
                      : 'none',
                }}
              >
                {item.value}
              </div>
              <span style={{ fontSize: 10.5, fontWeight: 700, height: 14, color: bg, whiteSpace: 'nowrap' }}>
                {tag}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', fontSize: 12, color: 'var(--vt-text-muted)' }}>
        <span><b style={{ color: '#8b5cf6' }}>■</b> Pivot</span>
        <span><b style={{ color: '#38bdf8' }}>■</b> {locale === 'vi' ? 'Mốc i (<= Pivot)' : 'Pointer i (<= Pivot)'}</span>
        <span><b style={{ color: '#f59e0b' }}>■</b> {locale === 'vi' ? 'Đang quét j' : 'Scanning j'}</span>
        <span><b style={{ color: '#ef4444' }}>■</b> {locale === 'vi' ? 'Hoán đổi' : 'Swapped'}</span>
        <span><b style={{ color: '#10b981' }}>■</b> {locale === 'vi' ? 'Đã cố định (lên mảng chính)' : 'Sorted (Main Array)'}</span>
      </div>
    </div>
  );
}
