import { motion } from 'framer-motion';
import { useI18n } from '../../../core/i18n';
import { MergeSortStep } from './types';

interface Props {
  step: MergeSortStep;
}

function inRange(idx: number, range: [number, number] | null): boolean {
  return range !== null && idx >= range[0] && idx <= range[1];
}

export function MergeSortRenderer({ step }: Props) {
  const { locale } = useI18n();
  const maxVal = Math.max(...step.items.map((i) => i.value), 1);
  const dropOffset = Math.min(step.depth, 3) * 24;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        width: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Phase, Range & Depth Badges */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 28, flexWrap: 'wrap', justifyContent: 'center' }}>
        <span
          style={{
            padding: '3px 10px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            background: step.phase === 'merge' ? 'rgba(16, 185, 129, 0.15)' : 'var(--vt-accent-soft)',
            color: step.phase === 'merge' ? '#10b981' : 'var(--vt-accent)',
            border: `1px solid ${step.phase === 'merge' ? '#10b981' : 'var(--vt-accent)'}`,
          }}
        >
          {step.phase === 'divide'
            ? locale === 'vi' ? 'Giai đoạn: Chia (Divide)' : 'Phase: Divide'
            : step.phase === 'merge'
              ? locale === 'vi' ? 'Giai đoạn: Trộn (Merge)' : 'Phase: Merge'
              : locale === 'vi' ? 'Hoàn tất' : 'Done'}
        </span>

        {step.activeRange && (
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              background: 'var(--vt-surface-2)',
              color: 'var(--vt-text)',
              border: '1px solid var(--vt-border-strong)',
            }}
          >
            [{step.activeRange[0]}..{step.activeRange[1]}]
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
            {locale === 'vi' ? `Tầng đệ quy: ${step.depth}` : `Depth: ${step.depth}`}
          </span>
        )}
      </div>

      {/* Depth-Aware Bars Stage (strictly contained) */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 10,
          height: 264,
          paddingBottom: 92,
          paddingInline: 8,
          width: '100%',
          maxWidth: 780,
          overflow: 'hidden',
        }}
      >
        {/* Main Array Baseline */}
        <div
          style={{
            position: 'absolute',
            left: 8,
            right: 8,
            bottom: 90,
            borderBottom: '1px dashed var(--vt-border-strong)',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: 0,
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
          const isComparing = step.comparingIndices.includes(idx);
          const isPlaced = step.placedIndices.includes(idx);
          const isSorted = step.sortedIndices.includes(idx);
          const isLeft = inRange(idx, step.leftRange);
          const isRight = inRange(idx, step.rightRange);
          const isActive = inRange(idx, step.activeRange);

          let bg = '#475569';
          let tag = '';
          if (isComparing) {
            bg = '#ef4444';
            tag = 'CMP';
          } else if (isPlaced || isSorted) {
            bg = '#10b981';
            tag = '✓';
          } else if (isLeft) {
            bg = '#38bdf8';
            tag = 'L';
          } else if (isRight) {
            bg = '#f59e0b';
            tag = 'R';
          }

          const barHeight = Math.max(34, Math.round((item.value / maxVal) * 126));
          const isDropped = isActive && !isSorted && !isPlaced && step.depth > 0;
          const dimmed = step.activeRange !== null && !isActive && !isSorted;

          return (
            <motion.div
              key={item.id}
              layout
              animate={{
                y: isDropped ? dropOffset : 0,
                opacity: dimmed ? 0.35 : 1,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              style={{
                flex: '1 1 0',
                maxWidth: 54,
                minWidth: 28,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: barHeight,
                  borderRadius: 9,
                  background: bg,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  paddingBottom: 7,
                  fontWeight: 700,
                  fontSize: 14,
                  color: '#ffffff',
                  boxShadow: isComparing ? '0 0 14px rgba(239, 68, 68, 0.5)' : 'none',
                }}
              >
                {item.value}
              </div>
              <span style={{ fontSize: 10, fontWeight: 700, height: 14, color: bg }}>
                {tag}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Temporary Merge Buffer (contained inside stage) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          minHeight: 40,
          padding: '6px 14px',
          borderRadius: 10,
          background: 'var(--vt-surface)',
          border: '1px solid var(--vt-border)',
          flexWrap: 'wrap',
          maxWidth: '100%',
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--vt-text-muted)' }}>
          {locale === 'vi' ? 'Mảng gộp tạm:' : 'Merge Buffer:'}
        </span>
        {step.mergeBuffer.length === 0 ? (
          <span style={{ fontSize: 12, color: 'var(--vt-text-muted)', opacity: 0.7 }}>
            {locale === 'vi' ? '(trống)' : '(empty)'}
          </span>
        ) : (
          step.mergeBuffer.map((val, i) => (
            <motion.span
              key={`${i}-${val}`}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{
                padding: '3px 9px',
                borderRadius: 6,
                background: 'rgba(16, 185, 129, 0.16)',
                color: '#10b981',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                fontWeight: 700,
                fontSize: 12.5,
              }}
            >
              {val}
            </motion.span>
          ))
        )}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', fontSize: 12, color: 'var(--vt-text-muted)' }}>
        <span><b style={{ color: '#38bdf8' }}>■</b> {locale === 'vi' ? 'Nửa trái (L)' : 'Left Half (L)'}</span>
        <span><b style={{ color: '#f59e0b' }}>■</b> {locale === 'vi' ? 'Nửa phải (R)' : 'Right Half (R)'}</span>
        <span><b style={{ color: '#ef4444' }}>■</b> {locale === 'vi' ? 'Đang so sánh' : 'Comparing'}</span>
        <span><b style={{ color: '#10b981' }}>■</b> {locale === 'vi' ? 'Đã trộn / Đã sắp xếp' : 'Merged / Sorted'}</span>
      </div>
    </div>
  );
}
