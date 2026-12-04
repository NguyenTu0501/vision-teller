import { motion } from 'framer-motion';
import { ArrowLeftRight, ArrowRight } from 'lucide-react';
import { useI18n } from '../../../core/i18n';
import { LinkedListStep, ListNodeState } from './types';

interface Props {
  step: LinkedListStep;
}

const NODE_STYLE: Record<ListNodeState, { bg: string; border: string }> = {
  idle: { bg: 'var(--vt-surface)', border: 'var(--vt-border-strong)' },
  active: { bg: 'rgba(56, 189, 248, 0.18)', border: '#38bdf8' },
  visited: { bg: 'rgba(16, 185, 129, 0.14)', border: '#10b981' },
  updated: { bg: 'rgba(16, 185, 129, 0.22)', border: '#10b981' },
  deleting: { bg: 'rgba(239, 68, 68, 0.2)', border: '#ef4444' },
};

export function LinkedListRenderer({ step }: Props) {
  const { locale } = useI18n();
  const isDoubly = step.kind === 'doubly';
  const isCircular = step.kind === 'circular';

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      {/* Top Type & Status */}
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--vt-text-muted)' }}>
          {isDoubly
            ? locale === 'vi' ? 'Con trỏ hai chiều: prev ⇄ next' : 'Bidirectional Pointers: prev ⇄ next'
            : isCircular
              ? locale === 'vi' ? 'Vòng khép kín: tail.next → HEAD' : 'Circular Link: tail.next → HEAD'
              : locale === 'vi' ? 'Con trỏ một chiều: next → null' : 'Singly Link: next → null'}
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

      {/* Nodes & Pointers */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 6, width: '100%', padding: '12px 4px' }}>
        {isDoubly && (
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--vt-text-muted)', padding: '0 4px' }}>
            null ⇄
          </span>
        )}

        {step.nodes.map((node, idx) => {
          const state = step.nodeStates[idx] ?? 'idle';
          const st = NODE_STYLE[state];
          const isHead = idx === 0;
          const isTail = idx === step.nodes.length - 1;

          return (
            <div key={`${node.id}-${idx}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <motion.div
                layout
                animate={{ scale: state === 'active' || state === 'updated' ? 1.07 : 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'stretch',
                  borderRadius: 10,
                  background: st.bg,
                  border: `2px solid ${st.border}`,
                  overflow: 'hidden',
                }}
              >
                {isDoubly && (
                  <div
                    style={{
                      padding: '10px 6px',
                      borderRight: `1px solid ${st.border}`,
                      fontSize: 10,
                      color: 'var(--vt-text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    prev
                  </div>
                )}
                <div
                  style={{
                    padding: '10px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    minWidth: 44,
                  }}
                >
                  <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--vt-text)' }}>{node.value}</span>
                  <span style={{ fontSize: 9.5, fontWeight: 700, color: isHead ? 'var(--vt-accent)' : 'var(--vt-text-muted)' }}>
                    {isHead && isTail ? 'HEAD/TAIL' : isHead ? 'HEAD' : isTail ? 'TAIL' : `[${idx}]`}
                  </span>
                </div>
                <div
                  style={{
                    padding: '10px 6px',
                    borderLeft: `1px solid ${st.border}`,
                    fontSize: 10,
                    color: 'var(--vt-text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  next
                </div>
              </motion.div>

              {!isTail && (
                isDoubly ? (
                  <ArrowLeftRight size={18} color={step.activePointerIndex === idx ? '#38bdf8' : 'var(--vt-text-muted)'} />
                ) : (
                  <ArrowRight size={18} color={step.activePointerIndex === idx ? '#38bdf8' : 'var(--vt-text-muted)'} />
                )
              )}
            </div>
          );
        })}

        {!isCircular ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--vt-text-muted)', fontSize: 12, fontWeight: 700 }}>
            <ArrowRight size={16} />
            <span>null</span>
          </div>
        ) : (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 999,
              fontSize: 11.5,
              fontWeight: 700,
              background: step.wrapArrowActive ? 'rgba(139, 92, 246, 0.22)' : 'var(--vt-surface-2)',
              color: step.wrapArrowActive ? '#a78bfa' : 'var(--vt-text-muted)',
              border: `1px solid ${step.wrapArrowActive ? '#8b5cf6' : 'var(--vt-border-strong)'}`,
            }}
          >
            <ArrowRight size={14} />
            <span>HEAD ({step.nodes[0]?.value})</span>
          </div>
        )}
      </div>

      {/* Circular Return Indicator Arc */}
      {isCircular && (
        <svg viewBox="0 0 600 36" style={{ width: '100%', maxWidth: 520, height: 32 }}>
          <path
            d="M 550 4 C 550 30, 50 30, 50 4"
            fill="none"
            stroke={step.wrapArrowActive ? '#8b5cf6' : 'var(--vt-border-strong)'}
            strokeWidth={step.wrapArrowActive ? 2.5 : 1.5}
            strokeDasharray="6 4"
          />
          <polygon points="50,2 44,11 56,11" fill={step.wrapArrowActive ? '#8b5cf6' : 'var(--vt-text-muted)'} />
          <text x="300" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={step.wrapArrowActive ? '#a78bfa' : 'var(--vt-text-muted)'}>
            tail.next → HEAD
          </text>
        </svg>
      )}

      {/* Traversal / Result Output */}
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
              key={`ll-out-${i}-${val}`}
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
