import { motion } from 'framer-motion';
import { BubbleSortStep } from './types';

interface Props {
  step: BubbleSortStep;
}

export function BubbleSortRenderer({ step }: Props) {
  const maxVal = Math.max(...step.items.map((i) => i.value), 1);

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 210 }}>
      {step.items.map((item, idx) => {
        const isComparing = step.comparingIndices.includes(idx);
        const isSwapped = step.swappedIndices.includes(idx);
        const isSorted = step.sortedIndices.includes(idx);

        let bg = '#334155';
        if (isSwapped) bg = '#ef4444';
        else if (isComparing) bg = '#f59e0b';
        else if (isSorted) bg = '#10b981';

        const barHeight = Math.max(40, Math.round((item.value / maxVal) * 160));

        return (
          <motion.div
            key={item.id}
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
              boxShadow: isComparing || isSwapped ? '0 0 16px rgba(245, 158, 11, 0.4)' : 'none',
            }}
          >
            {item.value}
          </motion.div>
        );
      })}
    </div>
  );
}
