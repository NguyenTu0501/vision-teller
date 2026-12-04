import { FlowVariant } from '../../../components/diagrams/NodeFlowDiagram';
import { BaseStep } from '../../../core/types';
import { DmlRowStatus, UserRow } from '../shared/sqlCommon';

export interface SqlInsertParams {
  query: string;
}

export type InsertNodeId = 'parser' | 'validator' | 'table' | 'commit';

export type InsertEdgeId = 'parse-to-validate' | 'validate-to-table' | 'table-to-commit';

export interface SqlInsertStep extends BaseStep {
  query: string;
  activeNode: InsertNodeId;
  completedNodes: InsertNodeId[];
  errorNode?: InsertNodeId;
  activeEdgeId?: InsertEdgeId;
  packetLabel?: string;
  packetVariant?: FlowVariant;
  rows: UserRow[];
  rowStatuses: Record<number, DmlRowStatus>;
  statusBadge?: { text: string; color: string };
  insertedCount: number;
}
