import { motion } from 'framer-motion';
import { useI18n } from '../../../core/i18n';
import { ArrayStep, CellState } from './types';

interface Props {
  step: ArrayStep;
}

const STATE_STYLE: Record<CellState, { bg: string; border: string; text: string }> = {
  idle: { bg: 'var(--vt-surface)', border: 'var(--vt-border-strong)', text: 'var(--vt-text)' },
  active: { bg: 'rgba(56, 189, 248, 0.2)', border: '#38bdf8', text: 'var(--vt-text)' },
  shifted: { bg: 'rgba(245, 158, 11, 0.2)', border: '#f59e0b', text: 'var(--vt-text)' },
  updated: { bg: 'rgba(16, 185, 129, 0.2)', border: '#10b981', text: 'var(--vt-text)' },
  deleting: { bg: 'rgba(239, 68, 68, 0.2)', border: '#ef4444', text: 'var(--vt-text)' },
  visited: { bg: 'rgba(16, 185, 129, 0.14)', border: '#10b981', text: 'var(--vt-text)' },
};

export function ArrayRenderer({ step }: Props) {
  const { locale } = useI18n();

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--vt-text-muted)' }}>
          {locale === 'vi' ? 'Bộ nhớ liên tiếp (Contiguous Memory):' : 'Contiguous Memory Layout:'}
        </span>
        {step.statusBadge && (
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 700,
              background: step.statusBadge.color,
              color: '#0f172a',
            }}
          >
            {step.statusBadge.text}
          </span>
        )}
      </div>

      {/* Contiguous Array Cells */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', width: '100%' }}>
        {step.cells.map((cell, idx) => {
          const state = step.cellStates[idx] ?? 'idle';
          const st = STATE_STYLE[state];

          return (
            <motion.div
              key={`${cell.id}-${idx}`}
              layout
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: state === 'active' || state === 'updated' ? 1.06 : 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              style={{
                minWidth: 66,
                padding: '12px 10px',
                borderRadius: 12,
                background: st.bg,
                border: `2px solid ${st.border}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--vt-text-muted)' }}>[{idx}]</span>
              <span style={{ fontSize: 18, fontWeight: 800, color: st.text }}>{cell.value}</span>
              <span style={{ fontSize: 9.5, color: 'var(--vt-text-muted)', fontFamily: 'monospace' }}>
                0x{(0x100 + idx * 4).toString(16)}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Output / Result Row */}
      <div
        style={{
          width: '100%',
          maxWidth: 640,
          padding: '10px 14px',
          borderRadius: 10,
          background: 'var(--vt-surface)',
          border: '1px solid var(--vt-border)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--vt-text-muted)' }}>
          {locale === 'vi' ? 'Kết quả:' : 'Output:'}
        </span>
        {step.outputItems.length === 0 ? (
          <span style={{ fontSize: 12, color: 'var(--vt-text-muted)', opacity: 0.7 }}>
            {locale === 'vi' ? '(đang xử lý...)' : '(in progress...)'}
          </span>
        ) : (
          step.outputItems.map((val, i) => (
            <span
              key={`out-${i}-${val}`}
              style={{
                padding: '2px 8px',
                borderRadius: 6,
                background: 'rgba(16, 185, 129, 0.16)',
                color: '#10b981',
                fontWeight: 700,
                fontSize: 12.5,
              }}
            >
              {val}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
