import { FlowVariant } from '../../../components/diagrams/NodeFlowDiagram';
import { BaseStep } from '../../../core/types';

export type AggFunc = 'COUNT' | 'SUM' | 'AVG' | 'MAX' | 'MIN';
export type GroupByCol = 'category' | 'city' | 'status';

export interface OrderRow {
  id: number;
  customer: string;
  category: string;
  city: string;
  amount: number;
  status: 'paid' | 'cancelled';
}

export interface SqlAggregateParams {
  aggFunc: AggFunc;
  groupBy: GroupByCol;
  whereClause: string;
  havingClause: string;
}

export type AggNodeId = 'from' | 'where' | 'groupby' | 'aggregate' | 'having';

export type AggEdgeId =
  | 'from-to-where'
  | 'where-to-group'
  | 'group-to-agg'
  | 'agg-to-having';

export type OrderRowStatus = 'idle' | 'scanning' | 'passed' | 'filtered-out';

export interface GroupBucket {
  key: string;
  rows: OrderRow[];
  aggValue: number | null;
  havingStatus: 'pending' | 'passed' | 'rejected';
}

export interface SqlAggregateStep extends BaseStep {
  sqlQuery: string;
  activeNode: AggNodeId;
  completedNodes: AggNodeId[];
  errorNode?: AggNodeId;
  activeEdgeId?: AggEdgeId;
  packetLabel?: string;
  packetVariant?: FlowVariant;
  rowStatuses: Record<number, OrderRowStatus>;
  groups: GroupBucket[];
  aggFunc: AggFunc;
  groupBy: GroupByCol;
  statusBadge?: { text: string; color: string };
}
