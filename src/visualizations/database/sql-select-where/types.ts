import { FlowVariant } from '../../../components/diagrams/NodeFlowDiagram';
import { BaseStep, LocalizedText } from '../../../core/types';

export type SqlColumn = 'id' | 'name' | 'age' | 'role' | 'city' | 'score';

export interface UserRow {
  id: number;
  name: string;
  age: number;
  role: string;
  city: string;
  score: number;
}

export interface SqlSelectParams {
  query: string;
}

export type SqlNodeId = 'parser' | 'table' | 'filter' | 'project' | 'result';

export type SqlEdgeId =
  | 'parse-to-table'
  | 'table-to-filter'
  | 'filter-to-project'
  | 'project-to-result';

export type RowStatus = 'idle' | 'scanning' | 'matched' | 'rejected';

export interface SqlSelectStep extends BaseStep {
  query: string;
  activeNode: SqlNodeId;
  completedNodes: SqlNodeId[];
  errorNode?: SqlNodeId;
  activeEdgeId?: SqlEdgeId;
  packetLabel?: string;
  packetVariant?: FlowVariant;
  selectedColumns: SqlColumn[];
  rowStatuses: Record<number, RowStatus>;
  matchedRows: Partial<UserRow>[];
  statusBadge?: {
    text: string;
    color: string;
  };
  note?: LocalizedText;
}
