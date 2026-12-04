import { motion } from 'framer-motion';
import { useI18n } from '../../../core/i18n';
import { InsertionSortStep } from './types';

interface Props {
  step: InsertionSortStep;
}

export function InsertionSortRenderer({ step }: Props) {
  const { locale } = useI18n();
  const maxVal = Math.max(...step.items.map((i) => i.value), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 16, height: 210 }}>
        {step.items.map((item, idx) => {
          const isKey = step.keyIndex === idx;
          const isComparing = step.comparingIndex === idx;
          const isShifted = step.shiftedIndices.includes(idx);
          const isSorted = step.sortedIndices.includes(idx);

          let bg = '#475569';
          let tag = '';
          if (isKey) {
            bg = '#38bdf8';
            tag = 'KEY';
          } else if (isShifted) {
            bg = '#ef4444';
            tag = 'SHIFT';
          } else if (isComparing) {
            bg = '#f59e0b';
            tag = 'CMP';
          } else if (isSorted) {
            bg = '#10b981';
          }

          const barHeight = Math.max(42, Math.round((item.value / maxVal) * 160));

          return (
            <div key={item.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                style={{
                  width: 54,
                  height: barHeight,
                  borderRadius: 10,
                  background: bg,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  paddingBottom: 10,
                  fontWeight: 700,
                  fontSize: 16,
                  color: '#ffffff',
                  boxShadow: isKey || isComparing ? `0 0 16px ${bg}80` : 'none',
                }}
              >
                {item.value}
              </motion.div>
              <span style={{ fontSize: 11, fontWeight: 700, height: 14, color: bg }}>
                {tag}
              </span>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 12, color: 'var(--vt-text-muted)' }}>
        <span><b style={{ color: '#38bdf8' }}>■</b> {locale === 'vi' ? 'Phần tử Key' : 'Key Element'}</span>
        <span><b style={{ color: '#f59e0b' }}>■</b> {locale === 'vi' ? 'Đang so sánh' : 'Comparing'}</span>
        <span><b style={{ color: '#ef4444' }}>■</b> {locale === 'vi' ? 'Dịch phải' : 'Shifted'}</span>
        <span><b style={{ color: '#10b981' }}>■</b> {locale === 'vi' ? 'Đã sắp xếp' : 'Sorted'}</span>
      </div>
    </div>
  );
}
