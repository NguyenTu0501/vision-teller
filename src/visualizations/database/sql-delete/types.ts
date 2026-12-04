import { FlowVariant } from '../../../components/diagrams/NodeFlowDiagram';
import { BaseStep } from '../../../core/types';
import { DmlRowStatus, UserRow } from '../shared/sqlCommon';

export interface SqlDeleteParams {
  query: string;
}

export type DeleteNodeId = 'parser' | 'table' | 'filter' | 'remove' | 'commit';

export type DeleteEdgeId =
  | 'parse-to-table'
  | 'table-to-filter'
  | 'filter-to-remove'
  | 'remove-to-commit';

export interface SqlDeleteStep extends BaseStep {
  query: string;
  activeNode: DeleteNodeId;
  completedNodes: DeleteNodeId[];
  errorNode?: DeleteNodeId;
  activeEdgeId?: DeleteEdgeId;
  packetLabel?: string;
  packetVariant?: FlowVariant;
  rows: UserRow[];
  rowStatuses: Record<number, DmlRowStatus>;
  statusBadge?: { text: string; color: string };
  deletedCount: number;
}
