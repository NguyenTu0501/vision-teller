import { CheckCircle2, Code2, Database, ShieldCheck } from 'lucide-react';
import { FlowEdge, FlowNode } from '../../../components/diagrams/NodeFlowDiagram';
import { useI18n } from '../../../core/i18n';
import { SqlDmlStage } from '../shared/SqlDmlStage';
import { InsertNodeId, SqlInsertStep } from './types';

interface Props {
  step: SqlInsertStep;
}

export function SqlInsertRenderer({ step }: Props) {
  const { locale } = useI18n();

  const statusOf = (id: InsertNodeId): FlowNode['status'] => {
    if (step.errorNode === id) return 'error';
    if (step.activeNode === id) return 'active';
    if (step.completedNodes.includes(id)) return 'completed';
    return 'idle';
  };

  const nodes: FlowNode[] = [
    {
      id: 'parser',
      label: { en: 'SQL Parser', vi: 'Phân tích SQL' },
      sublabel: { en: 'INSERT VALUES', vi: 'Tách cột & giá trị' },
      icon: Code2,
      x: 16,
      y: 25,
      status: statusOf('parser'),
    },
    {
      id: 'validator',
      label: { en: 'Constraint Check', vi: 'Kiểm tra ràng buộc' },
      sublabel: { en: 'PK & Types', vi: 'Khóa chính & Kiểu' },
      icon: ShieldCheck,
      x: 50,
      y: 25,
      status: statusOf('validator'),
    },
    {
      id: 'table',
      label: { en: 'users Table', vi: 'Bảng users' },
      sublabel: { en: 'Append Row', vi: 'Ghi dòng mới' },
      icon: Database,
      x: 84,
      y: 25,
      status: statusOf('table'),
    },
    {
      id: 'commit',
      label: { en: 'Commit Log', vi: 'Xác nhận Commit' },
      sublabel: { en: `${step.rows.length} total rows`, vi: `Tổng ${step.rows.length} dòng` },
      icon: CheckCircle2,
      x: 50,
      y: 78,
      status: statusOf('commit'),
    },
  ];

  const edges: FlowEdge[] = [
    {
      id: 'parse-to-validate',
      from: 'parser',
      to: 'validator',
      label: 'Check',
      curve: -14,
      active: step.activeEdgeId === 'parse-to-validate',
      variant: 'request',
    },
    {
      id: 'validate-to-table',
      from: 'validator',
      to: 'table',
      label: 'Write Row',
      curve: -14,
      active: step.activeEdgeId === 'validate-to-table',
      variant: 'handshake',
    },
    {
      id: 'table-to-commit',
      from: 'table',
      to: 'commit',
      label: 'Commit',
      curve: 18,
      active: step.activeEdgeId === 'table-to-commit',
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

  const summaryText =
    locale === 'vi'
      ? `Tổng số dòng: ${step.rows.length} (Đã thêm: ${step.insertedCount})`
      : `Total rows: ${step.rows.length} (Inserted: ${step.insertedCount})`;

  return (
    <SqlDmlStage
      nodes={nodes}
      edges={edges}
      activePacket={activePacket}
      rows={step.rows}
      rowStatuses={step.rowStatuses}
      statusBadge={step.statusBadge}
      summaryText={summaryText}
      query={step.query}
    />
  );
}
