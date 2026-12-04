import { Code2, Columns, Database, Filter, Table2 } from 'lucide-react';
import {
  FlowEdge,
  FlowNode,
  NodeFlowDiagram,
} from '../../../components/diagrams/NodeFlowDiagram';
import { useI18n } from '../../../core/i18n';
import { ALL_COLUMNS, MOCK_USERS } from './engine';
import { RowStatus, SqlNodeId, SqlSelectStep } from './types';

interface Props {
  step: SqlSelectStep;
}

const ROW_BG: Record<RowStatus, string> = {
  idle: 'transparent',
  scanning: 'rgba(56, 189, 248, 0.18)',
  matched: 'rgba(16, 185, 129, 0.14)',
  rejected: 'rgba(239, 68, 68, 0.08)',
};

export function SqlSelectRenderer({ step }: Props) {
  const { locale } = useI18n();

  const statusOf = (id: SqlNodeId): FlowNode['status'] => {
    if (step.errorNode === id) return 'error';
    if (step.activeNode === id) return 'active';
    if (step.completedNodes.includes(id)) return 'completed';
    return 'idle';
  };

  const nodes: FlowNode[] = [
    {
      id: 'parser',
      label: { en: 'SQL Parser', vi: 'Phân tích SQL' },
      sublabel: { en: 'Syntax & Plan', vi: 'Cú pháp' },
      icon: Code2,
      x: 15,
      y: 24,
      status: statusOf('parser'),
    },
    {
      id: 'table',
      label: { en: 'users Table', vi: 'Bảng users' },
      sublabel: { en: '6 Mock Rows', vi: '6 dòng' },
      icon: Database,
      x: 50,
      y: 24,
      status: statusOf('table'),
    },
    {
      id: 'filter',
      label: { en: 'WHERE Filter', vi: 'Bộ lọc WHERE' },
      sublabel: { en: 'Predicate', vi: 'Điều kiện' },
      icon: Filter,
      x: 85,
      y: 24,
      status: statusOf('filter'),
    },
    {
      id: 'project',
      label: { en: 'SELECT Cols', vi: 'Chiếu cột' },
      sublabel: { en: `${step.selectedColumns.length} col(s)`, vi: `${step.selectedColumns.length} cột` },
      icon: Columns,
      x: 72,
      y: 76,
      status: statusOf('project'),
    },
    {
      id: 'result',
      label: { en: 'Result Set', vi: 'Kết quả' },
      sublabel: { en: `${step.matchedRows.length} row(s)`, vi: `${step.matchedRows.length} dòng` },
      icon: Table2,
      x: 28,
      y: 76,
      status: statusOf('result'),
    },
  ];

  const edges: FlowEdge[] = [
    {
      id: 'parse-to-table',
      from: 'parser',
      to: 'table',
      label: 'Scan',
      curve: -14,
      active: step.activeEdgeId === 'parse-to-table',
      variant: 'request',
    },
    {
      id: 'table-to-filter',
      from: 'table',
      to: 'filter',
      label: 'Evaluate',
      curve: -14,
      active: step.activeEdgeId === 'table-to-filter',
      variant: step.packetVariant ?? 'request',
    },
    {
      id: 'filter-to-project',
      from: 'filter',
      to: 'project',
      label: 'Matched',
      curve: 18,
      active: step.activeEdgeId === 'filter-to-project',
      variant: 'request',
    },
    {
      id: 'project-to-result',
      from: 'project',
      to: 'result',
      label: 'Output',
      curve: 14,
      active: step.activeEdgeId === 'project-to-result',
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
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Main 2-Zone Split: Wide Diagram (~65%) + Compact Mock Table (~35%) */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 14,
          alignItems: 'stretch',
        }}
      >
        {/* Left: Wide 2D SQL Pipeline Diagram */}
        <div style={{ flex: '1.9 1 460px', minWidth: 0 }}>
          <NodeFlowDiagram nodes={nodes} edges={edges} activePacket={activePacket} height={380} />
        </div>

        {/* Right: Compact Mock Database Table */}
        <div
          style={{
            flex: '1 1 260px',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            background: 'var(--vt-surface)',
            border: '1px solid var(--vt-border)',
            borderRadius: 14,
            padding: 10,
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--vt-text)' }}>
              {locale === 'vi' ? 'Bảng: users' : 'Table: users'}
            </span>
            {step.statusBadge && (
              <span
                style={{
                  padding: '2px 7px',
                  borderRadius: 6,
                  fontSize: 10.5,
                  fontWeight: 700,
                  background: step.statusBadge.color,
                  color: '#0f172a',
                  whiteSpace: 'nowrap',
                }}
              >
                {step.statusBadge.text}
              </span>
            )}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5, whiteSpace: 'nowrap' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--vt-border-strong)' }}>
                  {ALL_COLUMNS.map((col) => {
                    const selected = step.selectedColumns.includes(col);
                    return (
                      <th
                        key={col}
                        style={{
                          textAlign: 'left',
                          padding: '4px 5px',
                          color: selected ? 'var(--vt-accent)' : 'var(--vt-text-muted)',
                          fontWeight: 700,
                          background: selected ? 'var(--vt-accent-soft)' : 'transparent',
                        }}
                      >
                        {col}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {MOCK_USERS.map((row) => {
                  const status = step.rowStatuses[row.id] ?? 'idle';
                  const dimmed = status === 'rejected';
                  return (
                    <tr
                      key={row.id}
                      style={{
                        background: ROW_BG[status],
                        opacity: dimmed ? 0.4 : 1,
                        borderBottom: '1px solid var(--vt-border)',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {ALL_COLUMNS.map((col) => (
                        <td
                          key={col}
                          style={{
                            padding: '4px 5px',
                            color: 'var(--vt-text)',
                            fontWeight: status === 'scanning' ? 700 : 400,
                          }}
                        >
                          {row[col]}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Compact Result Summary */}
          <div
            style={{
              marginTop: 'auto',
              padding: '6px 8px',
              borderRadius: 8,
              background: 'var(--vt-surface-2)',
              border: '1px solid var(--vt-border)',
              fontSize: 11.5,
              color: 'var(--vt-text-muted)',
            }}
          >
            <strong style={{ color: 'var(--vt-text)' }}>
              {locale === 'vi' ? 'Kết quả:' : 'Result:'}
            </strong>{' '}
            {step.matchedRows.length} {locale === 'vi' ? 'dòng' : 'row(s)'} ({step.selectedColumns.join(', ')})
          </div>
        </div>
      </div>

      {/* Bottom: Active SQL Query Bar */}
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
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--vt-text-muted)', textTransform: 'uppercase' }}>
          SQL
        </span>
        <code
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 13.5,
            color: 'var(--vt-code-text)',
            fontWeight: 600,
          }}
        >
          {step.query}
        </code>
      </div>
    </div>
  );
}
