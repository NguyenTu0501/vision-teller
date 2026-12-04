import { Calculator, Database, Filter, FolderKanban, ShieldCheck } from 'lucide-react';
import {
  FlowEdge,
  FlowNode,
  NodeFlowDiagram,
} from '../../../components/diagrams/NodeFlowDiagram';
import { useI18n } from '../../../core/i18n';
import { ORDERS } from './engine';
import { AggNodeId, OrderRowStatus, SqlAggregateStep } from './types';

interface Props {
  step: SqlAggregateStep;
}

const ROW_BG: Record<OrderRowStatus, string> = {
  idle: 'transparent',
  scanning: 'rgba(56, 189, 248, 0.18)',
  passed: 'rgba(16, 185, 129, 0.14)',
  'filtered-out': 'rgba(239, 68, 68, 0.08)',
};

export function SqlAggregateRenderer({ step }: Props) {
  const { locale } = useI18n();

  const statusOf = (id: AggNodeId): FlowNode['status'] => {
    if (step.errorNode === id) return 'error';
    if (step.activeNode === id) return 'active';
    if (step.completedNodes.includes(id)) return 'completed';
    return 'idle';
  };

  const nodes: FlowNode[] = [
    {
      id: 'from',
      label: { en: 'FROM orders', vi: 'FROM orders' },
      sublabel: { en: `${ORDERS.length} Rows`, vi: `${ORDERS.length} dòng` },
      icon: Database,
      x: 15,
      y: 24,
      status: statusOf('from'),
    },
    {
      id: 'where',
      label: { en: 'WHERE', vi: 'WHERE' },
      sublabel: { en: 'Filter Rows', vi: 'Lọc từng dòng' },
      icon: Filter,
      x: 50,
      y: 24,
      status: statusOf('where'),
    },
    {
      id: 'groupby',
      label: { en: 'GROUP BY', vi: 'GROUP BY' },
      sublabel: { en: `By ${step.groupBy}`, vi: `Theo ${step.groupBy}` },
      icon: FolderKanban,
      x: 85,
      y: 24,
      status: statusOf('groupby'),
    },
    {
      id: 'aggregate',
      label: { en: step.aggFunc, vi: step.aggFunc },
      sublabel: { en: 'Aggregate', vi: 'Tính tổng hợp' },
      icon: Calculator,
      x: 72,
      y: 76,
      status: statusOf('aggregate'),
    },
    {
      id: 'having',
      label: { en: 'HAVING', vi: 'HAVING' },
      sublabel: { en: 'Filter Groups', vi: 'Lọc theo nhóm' },
      icon: ShieldCheck,
      x: 28,
      y: 76,
      status: statusOf('having'),
    },
  ];

  const edges: FlowEdge[] = [
    {
      id: 'from-to-where',
      from: 'from',
      to: 'where',
      label: 'Rows',
      curve: -14,
      active: step.activeEdgeId === 'from-to-where',
      variant: 'request',
    },
    {
      id: 'where-to-group',
      from: 'where',
      to: 'groupby',
      label: 'Filtered',
      curve: -14,
      active: step.activeEdgeId === 'where-to-group',
      variant: 'handshake',
    },
    {
      id: 'group-to-agg',
      from: 'groupby',
      to: 'aggregate',
      label: 'Buckets',
      curve: 18,
      active: step.activeEdgeId === 'group-to-agg',
      variant: 'request',
    },
    {
      id: 'agg-to-having',
      from: 'aggregate',
      to: 'having',
      label: 'Summary',
      curve: 14,
      active: step.activeEdgeId === 'agg-to-having',
      variant: 'response',
    },
  ];

  const activePacket =
    step.activeEdgeId && step.packetLabel
      ? {
          edgeId: step.activeEdgeId,
          label: step.packetLabel,
          variant: step.packetVariant ?? 'request',
        }
      : undefined;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* TOP: Source Table (orders) */}
      <div
        style={{
          background: 'var(--vt-surface)',
          border: '1px solid var(--vt-border)',
          borderRadius: 12,
          padding: 10,
          overflowX: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--vt-accent)' }}>
            {locale === 'vi' ? 'Bảng nguồn: orders (7 dòng)' : 'Source Table: orders (7 rows)'}
          </span>
          {step.statusBadge && (
            <span
              style={{
                padding: '2px 8px',
                borderRadius: 6,
                fontSize: 10.5,
                fontWeight: 700,
                background: step.statusBadge.color,
                color: '#0f172a',
              }}
            >
              {step.statusBadge.text}
            </span>
          )}
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5, whiteSpace: 'nowrap' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--vt-border-strong)', color: 'var(--vt-text-muted)' }}>
              <th style={{ textAlign: 'left', padding: '4px 6px' }}>id</th>
              <th style={{ textAlign: 'left', padding: '4px 6px' }}>customer</th>
              <th style={{ textAlign: 'left', padding: '4px 6px', color: step.groupBy === 'category' ? '#a78bfa' : undefined }}>category</th>
              <th style={{ textAlign: 'left', padding: '4px 6px', color: step.groupBy === 'city' ? '#a78bfa' : undefined }}>city</th>
              <th style={{ textAlign: 'left', padding: '4px 6px' }}>amount</th>
              <th style={{ textAlign: 'left', padding: '4px 6px', color: step.groupBy === 'status' ? '#a78bfa' : undefined }}>status</th>
            </tr>
          </thead>
          <tbody>
            {ORDERS.map((r) => {
              const st = step.rowStatuses[r.id] ?? 'idle';
              const rejected = st === 'filtered-out';
              return (
                <tr
                  key={r.id}
                  style={{
                    background: ROW_BG[st],
                    opacity: rejected ? 0.35 : 1,
                    textDecoration: rejected ? 'line-through' : 'none',
                    borderBottom: '1px solid var(--vt-border)',
                  }}
                >
                  <td style={{ padding: '4px 6px' }}>{r.id}</td>
                  <td style={{ padding: '4px 6px', fontWeight: 600 }}>{r.customer}</td>
                  <td style={{ padding: '4px 6px' }}>{r.category}</td>
                  <td style={{ padding: '4px 6px' }}>{r.city}</td>
                  <td style={{ padding: '4px 6px', fontWeight: 600 }}>{r.amount}</td>
                  <td style={{ padding: '4px 6px', color: r.status === 'cancelled' ? '#f59e0b' : '#10b981' }}>
                    {r.status}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MIDDLE: Full-Width Execution Order Pipeline */}
      <NodeFlowDiagram nodes={nodes} edges={edges} activePacket={activePacket} height={350} />

      {/* BOTTOM: Group Buckets & HAVING Result */}
      <div
        style={{
          background: 'var(--vt-surface)',
          border: '1px solid var(--vt-border)',
          borderRadius: 12,
          padding: 12,
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 700, color: '#a78bfa', marginBottom: 8 }}>
          {locale === 'vi'
            ? `Các nhóm theo ${step.groupBy} (${step.groups.length} nhóm)`
            : `Group Buckets by ${step.groupBy} (${step.groups.length} groups)`}
        </div>
        {step.groups.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--vt-text-muted)' }}>
            {locale === 'vi' ? '(Chưa tới bước GROUP BY)' : '(Waiting for GROUP BY step)'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
            {step.groups.map((g) => {
              const rejected = g.havingStatus === 'rejected';
              const passed = g.havingStatus === 'passed';
              const borderColor = rejected ? '#ef4444' : passed ? '#10b981' : '#8b5cf6';

              return (
                <div
                  key={g.key}
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    background: 'var(--vt-surface-2)',
                    border: `1.5px solid ${borderColor}`,
                    opacity: rejected ? 0.45 : 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, fontSize: 13, color: 'var(--vt-text)' }}>{g.key}</span>
                    {g.havingStatus !== 'pending' && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: 4,
                          background: passed ? '#10b981' : '#ef4444',
                          color: '#0f172a',
                        }}
                      >
                        {passed ? 'PASS' : 'REJECTED'}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--vt-text-muted)' }}>
                    {g.rows.map((r) => `${r.customer}(${r.amount})`).join(', ')}
                  </div>
                  {g.aggValue !== null && (
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--vt-accent)' }}>
                      {step.aggFunc === 'COUNT' ? 'COUNT(*)' : `${step.aggFunc}(amount)`} = {g.aggValue}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SQL Query Bar */}
      <div
        style={{
          background: 'var(--vt-code-bg)',
          border: '1px solid var(--vt-border)',
          borderRadius: 10,
          padding: '9px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          overflowX: 'auto',
        }}
      >
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--vt-text-muted)' }}>SQL</span>
        <code
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 12.5,
            color: 'var(--vt-code-text)',
            fontWeight: 600,
          }}
        >
          {step.sqlQuery}
        </code>
      </div>
    </div>
  );
}
