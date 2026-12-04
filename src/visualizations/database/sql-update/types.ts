import { FlowVariant } from '../../../components/diagrams/NodeFlowDiagram';
import { BaseStep } from '../../../core/types';
import { DmlRowStatus, SqlColumn, UserRow } from '../shared/sqlCommon';

export interface SqlUpdateParams {
  query: string;
}

export type UpdateNodeId = 'parser' | 'table' | 'filter' | 'mutate' | 'commit';

export type UpdateEdgeId =
  | 'parse-to-table'
  | 'table-to-filter'
  | 'filter-to-mutate'
  | 'mutate-to-commit';

export interface SqlUpdateStep extends BaseStep {
  query: string;
  activeNode: UpdateNodeId;
  completedNodes: UpdateNodeId[];
  errorNode?: UpdateNodeId;
  activeEdgeId?: UpdateEdgeId;
  packetLabel?: string;
  packetVariant?: FlowVariant;
  rows: UserRow[];
  rowStatuses: Record<number, DmlRowStatus>;
  changedCells: Record<number, SqlColumn[]>;
  statusBadge?: { text: string; color: string };
  updatedCount: number;
}
