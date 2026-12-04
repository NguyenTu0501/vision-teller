import { CheckCircle2, Code2, Database, Filter, Trash2 } from 'lucide-react';
import { FlowEdge, FlowNode } from '../../../components/diagrams/NodeFlowDiagram';
import { useI18n } from '../../../core/i18n';
import { SqlDmlStage } from '../shared/SqlDmlStage';
import { DeleteNodeId, SqlDeleteStep } from './types';

interface Props {
  step: SqlDeleteStep;
}

export function SqlDeleteRenderer({ step }: Props) {
  const { locale } = useI18n();

  const statusOf = (id: DeleteNodeId): FlowNode['status'] => {
    if (step.errorNode === id) return 'error';
    if (step.activeNode === id) return 'active';
    if (step.completedNodes.includes(id)) return 'completed';
    return 'idle';
  };

  const nodes: FlowNode[] = [
    {
      id: 'parser',
      label: { en: 'SQL Parser', vi: 'Phân tích SQL' },
      sublabel: { en: 'DELETE & WHERE', vi: 'Tách điều kiện' },
      icon: Code2,
      x: 15,
      y: 24,
      status: statusOf('parser'),
    },
    {
      id: 'table',
      label: { en: 'users Table', vi: 'Bảng users' },
      sublabel: { en: `${step.rows.length} Rows`, vi: `${step.rows.length} dòng` },
      icon: Database,
      x: 50,
      y: 24,
      status: statusOf('table'),
    },
    {
      id: 'filter',
      label: { en: 'WHERE Filter', vi: 'Bộ lọc WHERE' },
      sublabel: { en: 'Find Targets', vi: 'Tìm dòng xóa' },
      icon: Filter,
      x: 85,
      y: 24,
      status: statusOf('filter'),
    },
    {
      id: 'remove',
      label: { en: 'Remove Rows', vi: 'Xóa dòng' },
      sublabel: { en: 'Free Slots', vi: 'Gỡ khỏi bảng' },
      icon: Trash2,
      x: 72,
      y: 76,
      status: statusOf('remove'),
    },
    {
      id: 'commit',
      label: { en: 'Commit', vi: 'Xác nhận Commit' },
      sublabel: { en: `${step.deletedCount} deleted`, vi: `${step.deletedCount} dòng xóa` },
      icon: CheckCircle2,
      x: 28,
      y: 76,
      status: statusOf('commit'),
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
      variant: step.packetVariant ?? 'error',
    },
    {
      id: 'filter-to-remove',
      from: 'filter',
      to: 'remove',
      label: 'Matched',
      curve: 18,
      active: step.activeEdgeId === 'filter-to-remove',
      variant: 'error',
    },
    {
      id: 'remove-to-commit',
      from: 'remove',
      to: 'commit',
      label: 'Commit',
      curve: 14,
      active: step.activeEdgeId === 'remove-to-commit',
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
      ? `Số dòng còn lại: ${step.rows.length} (Đã xóa: ${step.deletedCount})`
      : `Remaining rows: ${step.rows.length} (Deleted: ${step.deletedCount})`;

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
