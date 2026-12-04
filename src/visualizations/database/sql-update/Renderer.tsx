import { CheckCircle2, Code2, Database, Filter, Pencil } from 'lucide-react';
import { FlowEdge, FlowNode } from '../../../components/diagrams/NodeFlowDiagram';
import { useI18n } from '../../../core/i18n';
import { SqlDmlStage } from '../shared/SqlDmlStage';
import { SqlUpdateStep, UpdateNodeId } from './types';

interface Props {
  step: SqlUpdateStep;
}

export function SqlUpdateRenderer({ step }: Props) {
  const { locale } = useI18n();

  const statusOf = (id: UpdateNodeId): FlowNode['status'] => {
    if (step.errorNode === id) return 'error';
    if (step.activeNode === id) return 'active';
    if (step.completedNodes.includes(id)) return 'completed';
    return 'idle';
  };

  const nodes: FlowNode[] = [
    {
      id: 'parser',
      label: { en: 'SQL Parser', vi: 'Phân tích SQL' },
      sublabel: { en: 'SET & WHERE', vi: 'Tách SET & WHERE' },
      icon: Code2,
      x: 15,
      y: 24,
      status: statusOf('parser'),
    },
    {
      id: 'table',
      label: { en: 'users Table', vi: 'Bảng users' },
      sublabel: { en: '6 Rows', vi: '6 dòng' },
      icon: Database,
      x: 50,
      y: 24,
      status: statusOf('table'),
    },
    {
      id: 'filter',
      label: { en: 'WHERE Filter', vi: 'Bộ lọc WHERE' },
      sublabel: { en: 'Find Targets', vi: 'Tìm dòng khớp' },
      icon: Filter,
      x: 85,
      y: 24,
      status: statusOf('filter'),
    },
    {
      id: 'mutate',
      label: { en: 'Apply SET', vi: 'Ghi giá trị mới' },
      sublabel: { en: 'In-Place Update', vi: 'Cập nhật ô' },
      icon: Pencil,
      x: 72,
      y: 76,
      status: statusOf('mutate'),
    },
    {
      id: 'commit',
      label: { en: 'Commit', vi: 'Xác nhận Commit' },
      sublabel: { en: `${step.updatedCount} updated`, vi: `${step.updatedCount} dòng sửa` },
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
      variant: step.packetVariant ?? 'handshake',
    },
    {
      id: 'filter-to-mutate',
      from: 'filter',
      to: 'mutate',
      label: 'Matched',
      curve: 18,
      active: step.activeEdgeId === 'filter-to-mutate',
      variant: 'request',
    },
    {
      id: 'mutate-to-commit',
      from: 'mutate',
      to: 'commit',
      label: 'Commit',
      curve: 14,
      active: step.activeEdgeId === 'mutate-to-commit',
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
      ? `Số dòng đã cập nhật: ${step.updatedCount} / ${step.rows.length}`
      : `Updated rows: ${step.updatedCount} / ${step.rows.length}`;

  return (
    <SqlDmlStage
      nodes={nodes}
      edges={edges}
      activePacket={activePacket}
      rows={step.rows}
      rowStatuses={step.rowStatuses}
      changedCells={step.changedCells}
      statusBadge={step.statusBadge}
      summaryText={summaryText}
      query={step.query}
    />
  );
}
