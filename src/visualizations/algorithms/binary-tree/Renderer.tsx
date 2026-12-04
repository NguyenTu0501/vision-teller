import { motion } from 'framer-motion';
import { useI18n } from '../../../core/i18n';
import { BinaryTreeStep, TreeNodeVisualState } from './types';

interface Props {
  step: BinaryTreeStep;
}

const NODE_COLORS: Record<TreeNodeVisualState, { fill: string; stroke: string; text: string }> = {
  idle: { fill: 'var(--vt-surface-2)', stroke: 'var(--vt-border-strong)', text: 'var(--vt-text)' },
  active: { fill: '#38bdf8', stroke: '#7dd3fc', text: '#0f172a' },
  visited: { fill: '#10b981', stroke: '#34d399', text: '#0f172a' },
  queued: { fill: '#f59e0b', stroke: '#fbbf24', text: '#0f172a' },
  successor: { fill: '#8b5cf6', stroke: '#a78bfa', text: '#ffffff' },
  deleting: { fill: '#ef4444', stroke: '#f87171', text: '#ffffff' },
  found: { fill: '#10b981', stroke: '#6ee7b7', text: '#0f172a' },
};

export function BinaryTreeRenderer({ step }: Props) {
  const { locale, t } = useI18n();
  const nodeMap = new Map(step.treeNodes.map((n) => [n.id, n]));
  const maxDepth = Math.max(...step.treeNodes.map((n) => n.depth), 0);
  const svgHeight = Math.max(260, 96 + maxDepth * 64);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Top Status & Legend */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 11.5, color: 'var(--vt-text-muted)' }}>
          <span><b style={{ color: '#38bdf8' }}>●</b> {locale === 'vi' ? 'Đang xét' : 'Active'}</span>
          <span><b style={{ color: '#f59e0b' }}>●</b> {locale === 'vi' ? 'Trong Queue' : 'Queued'}</span>
          <span><b style={{ color: '#8b5cf6' }}>●</b> {locale === 'vi' ? 'Con kế thừa' : 'Successor'}</span>
          <span><b style={{ color: '#ef4444' }}>●</b> {locale === 'vi' ? 'Sắp xoá' : 'Deleting'}</span>
          <span><b style={{ color: '#10b981' }}>●</b> {locale === 'vi' ? 'Đã thăm / Tìm thấy' : 'Visited / Found'}</span>
        </div>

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

      {/* SVG Binary Search Tree */}
      <div
        style={{
          width: '100%',
          background: 'var(--vt-surface)',
          border: '1px solid var(--vt-border)',
          borderRadius: 14,
          overflow: 'hidden',
        }}
      >
        <svg viewBox={`0 0 820 ${svgHeight}`} style={{ width: '100%', height: svgHeight, display: 'block' }}>
          {/* Edges */}
          {step.treeNodes.map((node) => {
            if (node.parentId === null) return null;
            const parent = nodeMap.get(node.parentId);
            if (!parent) return null;
            const isActiveEdge =
              step.activeEdge &&
              step.activeEdge[0] === parent.id &&
              step.activeEdge[1] === node.id;

            return (
              <line
                key={`edge-${parent.id}-${node.id}`}
                x1={parent.x}
                y1={parent.y}
                x2={node.x}
                y2={node.y}
                stroke={isActiveEdge ? '#38bdf8' : 'var(--vt-border-strong)'}
                strokeWidth={isActiveEdge ? 3.5 : 2}
              />
            );
          })}

          {/* Nodes */}
          {step.treeNodes.map((node) => {
            const state = step.nodeStates[node.id] ?? 'idle';
            const style = NODE_COLORS[state];
            const isRoot = node.parentId === null;

            return (
              <motion.g
                key={node.id}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: state === 'active' || state === 'found' ? 1.1 : 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                style={{ transformOrigin: `${node.x}px ${node.y}px` }}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={22}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth={2.5}
                />
                <text
                  x={node.x}
                  y={node.y + 5}
                  textAnchor="middle"
                  fontSize={13.5}
                  fontWeight={700}
                  fill={style.text}
                >
                  {node.value}
                </text>
                {isRoot && (
                  <text
                    x={node.x}
                    y={node.y - 28}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight={700}
                    fill="var(--vt-accent)"
                  >
                    ROOT
                  </text>
                )}
              </motion.g>
            );
          })}
        </svg>
      </div>

      {/* Live Queue / Stack & Output Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
        <div
          style={{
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
            {t(step.structureLabel)}:
          </span>
          {step.structureItems.length === 0 ? (
            <span style={{ fontSize: 12, color: 'var(--vt-text-muted)', opacity: 0.65 }}>
              {locale === 'vi' ? '(trống)' : '(empty)'}
            </span>
          ) : (
            step.structureItems.map((val, idx) => (
              <span
                key={`s-${idx}-${val}`}
                style={{
                  padding: '2px 8px',
                  borderRadius: 6,
                  background: 'var(--vt-accent-soft)',
                  color: 'var(--vt-accent)',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                {val}
              </span>
            ))
          )}
        </div>

        <div
          style={{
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
            {locale === 'vi' ? 'Kết quả duyệt:' : 'Output:'}
          </span>
          {step.outputItems.length === 0 ? (
            <span style={{ fontSize: 12, color: 'var(--vt-text-muted)', opacity: 0.65 }}>
              {locale === 'vi' ? '(chưa có)' : '(none)'}
            </span>
          ) : (
            step.outputItems.map((val, idx) => (
              <span
                key={`o-${idx}-${val}`}
                style={{
                  padding: '2px 8px',
                  borderRadius: 6,
                  background: 'rgba(16, 185, 129, 0.16)',
                  color: '#10b981',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                {val}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
