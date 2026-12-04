import { Building2, GitMerge, Table2, Users } from 'lucide-react';
import {
  FlowEdge,
  FlowNode,
  NodeFlowDiagram,
} from '../../../components/diagrams/NodeFlowDiagram';
import { useI18n } from '../../../core/i18n';
import { DEPARTMENTS, EMPLOYEES } from './engine';
import { JoinNodeId, JoinRowStatus, SqlJoinStep } from './types';

interface Props {
  step: SqlJoinStep;
}

const ROW_BG: Record<JoinRowStatus, string> = {
  idle: 'transparent',
  scanning: 'rgba(56, 189, 248, 0.2)',
  matched: 'rgba(16, 185, 129, 0.16)',
  unmatched: 'rgba(239, 68, 68, 0.1)',
  'null-padded': 'rgba(245, 158, 11, 0.18)',
};

export function SqlJoinRenderer({ step }: Props) {
  const { locale } = useI18n();

  const statusOf = (id: JoinNodeId): FlowNode['status'] => {
    if (step.errorNode === id) return 'error';
    if (step.activeNode === id) return 'active';
    if (step.completedNodes.includes(id)) return 'completed';
    return 'idle';
  };

  const nodes: FlowNode[] = [
    {
      id: 'left-table',
      label: { en: 'employees (e)', vi: 'employees (e)' },
      sublabel: { en: '4 Rows', vi: '4 dòng' },
      icon: Users,
      x: 16,
      y: 25,
      status: statusOf('left-table'),
    },
    {
      id: 'right-table',
      label: { en: 'departments (d)', vi: 'departments (d)' },
      sublabel: { en: '3 Rows', vi: '3 dòng' },
      icon: Building2,
      x: 16,
      y: 75,
      status: statusOf('right-table'),
    },
    {
      id: 'matcher',
      label: { en: 'JOIN Matcher', vi: 'Bộ ghép JOIN' },
      sublabel: { en: 'ON + WHERE', vi: 'ON + WHERE' },
      icon: GitMerge,
      x: 52,
      y: 50,
      status: statusOf('matcher'),
    },
    {
      id: 'result',
      label: { en: 'Result Set', vi: 'Bảng kết quả' },
      sublabel: { en: `${step.resultRows.length} row(s)`, vi: `${step.resultRows.length} dòng` },
      icon: Table2,
      x: 86,
      y: 50,
      status: statusOf('result'),
    },
  ];

  const edges: FlowEdge[] = [
    {
      id: 'left-to-match',
      from: 'left-table',
      to: 'matcher',
      label: 'e.dept_id',
      curve: -18,
      active: step.activeEdgeId === 'left-to-match',
      variant: 'request',
    },
    {
      id: 'right-to-match',
      from: 'right-table',
      to: 'matcher',
      label: 'd.dept_id',
      curve: 18,
      active: step.activeEdgeId === 'right-to-match',
      variant: 'handshake',
    },
    {
      id: 'match-to-result',
      from: 'matcher',
      to: 'result',
      label: 'Emit Row',
      curve: 0,
      active: step.activeEdgeId === 'match-to-result',
      variant: step.packetVariant ?? 'response',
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
      {/* TOP: 2 Source Tables Side by Side */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
        {/* Table 1: employees */}
        <div
          style={{
            background: 'var(--vt-surface)',
            border: '1px solid var(--vt-border)',
            borderRadius: 12,
            padding: 10,
            overflowX: 'auto',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--vt-accent)', marginBottom: 6 }}>
            {locale === 'vi' ? 'Bảng 1: employees (e)' : 'Table 1: employees (e)'}
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5, whiteSpace: 'nowrap' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--vt-border-strong)', color: 'var(--vt-text-muted)' }}>
                <th style={{ textAlign: 'left', padding: '4px 6px' }}>emp_id</th>
                <th style={{ textAlign: 'left', padding: '4px 6px' }}>name</th>
                <th style={{ textAlign: 'left', padding: '4px 6px' }}>dept_id</th>
                <th style={{ textAlign: 'left', padding: '4px 6px' }}>salary</th>
              </tr>
            </thead>
            <tbody>
              {EMPLOYEES.map((e) => {
                const st = step.leftStatuses[e.emp_id] ?? 'idle';
                return (
                  <tr
                    key={e.emp_id}
                    style={{
                      background: ROW_BG[st],
                      opacity: st === 'unmatched' ? 0.45 : 1,
                      borderBottom: '1px solid var(--vt-border)',
                    }}
                  >
                    <td style={{ padding: '4px 6px' }}>{e.emp_id}</td>
                    <td style={{ padding: '4px 6px', fontWeight: 600 }}>{e.name}</td>
                    <td style={{ padding: '4px 6px', color: e.dept_id === null ? '#f59e0b' : 'var(--vt-text)' }}>
                      {e.dept_id ?? 'NULL'}
                    </td>
                    <td style={{ padding: '4px 6px' }}>{e.salary}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Table 2: departments */}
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
            <span style={{ fontSize: 12, fontWeight: 700, color: '#a78bfa' }}>
              {locale === 'vi' ? 'Bảng 2: departments (d)' : 'Table 2: departments (d)'}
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
                }}
              >
                {step.statusBadge.text}
              </span>
            )}
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5, whiteSpace: 'nowrap' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--vt-border-strong)', color: 'var(--vt-text-muted)' }}>
                <th style={{ textAlign: 'left', padding: '4px 6px' }}>dept_id</th>
                <th style={{ textAlign: 'left', padding: '4px 6px' }}>dept_name</th>
                <th style={{ textAlign: 'left', padding: '4px 6px' }}>floor</th>
              </tr>
            </thead>
            <tbody>
              {DEPARTMENTS.map((d) => {
                const st = step.rightStatuses[d.dept_id] ?? 'idle';
                return (
                  <tr
                    key={d.dept_id}
                    style={{
                      background: ROW_BG[st],
                      opacity: st === 'unmatched' ? 0.45 : 1,
                      borderBottom: '1px solid var(--vt-border)',
                    }}
                  >
                    <td style={{ padding: '4px 6px' }}>{d.dept_id}</td>
                    <td style={{ padding: '4px 6px', fontWeight: 600 }}>{d.dept_name}</td>
                    <td style={{ padding: '4px 6px' }}>{d.floor}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MIDDLE: Full-Width Visualizer Diagram */}
      <NodeFlowDiagram nodes={nodes} edges={edges} activePacket={activePacket} height={310} />

      {/* BOTTOM: Full-Width Joined Result Table */}
      <div
        style={{
          width: '100%',
          background: 'var(--vt-surface)',
          border: '1px solid var(--vt-border)',
          borderRadius: 14,
          padding: 12,
          overflowX: 'auto',
        }}
      >
        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#10b981', marginBottom: 8 }}>
          {locale === 'vi' ? `Kết quả sau JOIN (${step.resultRows.length} dòng)` : `JOIN Result (${step.resultRows.length} rows)`}
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, whiteSpace: 'nowrap' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--vt-border-strong)', color: 'var(--vt-text-muted)' }}>
              <th style={{ textAlign: 'left', padding: '5px 8px' }}>emp_id</th>
              <th style={{ textAlign: 'left', padding: '5px 8px' }}>name</th>
              <th style={{ textAlign: 'left', padding: '5px 8px' }}>dept_id</th>
              <th style={{ textAlign: 'left', padding: '5px 8px' }}>salary</th>
              <th style={{ textAlign: 'left', padding: '5px 8px' }}>dept_name</th>
              <th style={{ textAlign: 'left', padding: '5px 8px' }}>floor</th>
            </tr>
          </thead>
          <tbody>
            {step.resultRows.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '12px 8px', color: 'var(--vt-text-muted)', textAlign: 'center' }}>
                  {locale === 'vi' ? '(chưa có dòng khớp)' : '(no rows yet)'}
                </td>
              </tr>
            ) : (
              step.resultRows.map((r, i) => (
                <tr key={`jr-${i}`} style={{ borderBottom: '1px solid var(--vt-border)' }}>
                  <td style={{ padding: '5px 8px', color: r.emp_id === null ? '#f59e0b' : 'var(--vt-text)' }}>
                    {r.emp_id ?? 'NULL'}
                  </td>
                  <td style={{ padding: '5px 8px', color: r.name === null ? '#f59e0b' : 'var(--vt-text)', fontWeight: 600 }}>
                    {r.name ?? 'NULL'}
                  </td>
                  <td style={{ padding: '5px 8px', color: r.dept_id === null ? '#f59e0b' : 'var(--vt-text)' }}>
                    {r.dept_id ?? 'NULL'}
                  </td>
                  <td style={{ padding: '5px 8px', color: r.salary === null ? '#f59e0b' : 'var(--vt-text)' }}>
                    {r.salary ?? 'NULL'}
                  </td>
                  <td style={{ padding: '5px 8px', color: r.dept_name === null ? '#f59e0b' : 'var(--vt-text)', fontWeight: 600 }}>
                    {r.dept_name ?? 'NULL'}
                  </td>
                  <td style={{ padding: '5px 8px', color: r.floor === null ? '#f59e0b' : 'var(--vt-text)' }}>
                    {r.floor ?? 'NULL'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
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
