import {
  ActivePacket,
  FlowEdge,
  FlowNode,
  NodeFlowDiagram,
} from '../../../components/diagrams/NodeFlowDiagram';
import { useI18n } from '../../../core/i18n';
import { ALL_COLUMNS, DmlRowStatus, SqlColumn, UserRow } from './sqlCommon';

interface Props {
  nodes: FlowNode[];
  edges: FlowEdge[];
  activePacket?: ActivePacket;
  rows: UserRow[];
  rowStatuses: Record<number, DmlRowStatus>;
  changedCells?: Record<number, SqlColumn[]>;
  statusBadge?: { text: string; color: string };
  summaryText: string;
  query: string;
}

const ROW_BG: Record<DmlRowStatus, string> = {
  idle: 'transparent',
  scanning: 'rgba(56, 189, 248, 0.18)',
  matched: 'rgba(245, 158, 11, 0.16)',
  rejected: 'rgba(100, 116, 139, 0.08)',
  inserted: 'rgba(16, 185, 129, 0.2)',
  updated: 'rgba(56, 189, 248, 0.2)',
  deleted: 'rgba(239, 68, 68, 0.2)',
};

export function SqlDmlStage({
  nodes,
  edges,
  activePacket,
  rows,
  rowStatuses,
  changedCells,
  statusBadge,
  summaryText,
  query,
}: Props) {
  const { locale } = useI18n();

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'stretch' }}>
        {/* Left: Wide 2D SQL Pipeline Diagram */}
        <div style={{ flex: '1.9 1 460px', minWidth: 0 }}>
          <NodeFlowDiagram nodes={nodes} edges={edges} activePacket={activePacket} height={380} />
        </div>

        {/* Right: Compact Live Table */}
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
            {statusBadge && (
              <span
                style={{
                  padding: '2px 7px',
                  borderRadius: 6,
                  fontSize: 10.5,
                  fontWeight: 700,
                  background: statusBadge.color,
                  color: '#0f172a',
                  whiteSpace: 'nowrap',
                }}
              >
                {statusBadge.text}
              </span>
            )}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5, whiteSpace: 'nowrap' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--vt-border-strong)' }}>
                  {ALL_COLUMNS.map((col) => (
                    <th
                      key={col}
                      style={{
                        textAlign: 'left',
                        padding: '4px 5px',
                        color: 'var(--vt-text-muted)',
                        fontWeight: 700,
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const status = rowStatuses[row.id] ?? 'idle';
                  const isDeleted = status === 'deleted';
                  const dimmed = status === 'rejected';
                  const modifiedCols = changedCells?.[row.id] ?? [];

                  return (
                    <tr
                      key={row.id}
                      style={{
                        background: ROW_BG[status],
                        opacity: dimmed ? 0.4 : isDeleted ? 0.7 : 1,
                        textDecoration: isDeleted ? 'line-through' : 'none',
                        borderBottom: '1px solid var(--vt-border)',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {ALL_COLUMNS.map((col) => {
                        const cellModified = modifiedCols.includes(col);
                        return (
                          <td
                            key={col}
                            style={{
                              padding: '4px 5px',
                              color: cellModified ? 'var(--vt-accent)' : 'var(--vt-text)',
                              fontWeight: cellModified || status === 'inserted' || status === 'scanning' ? 700 : 400,
                            }}
                          >
                            {row[col]}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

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
            {summaryText}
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
          {query}
        </code>
      </div>
    </div>
  );
}
