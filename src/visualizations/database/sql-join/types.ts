import { FlowVariant } from '../../../components/diagrams/NodeFlowDiagram';
import { BaseStep } from '../../../core/types';

export type JoinType = 'INNER' | 'LEFT' | 'RIGHT' | 'FULL';

export interface EmployeeRow {
  emp_id: number;
  name: string;
  dept_id: number | null;
  salary: number;
}

export interface DepartmentRow {
  dept_id: number;
  dept_name: string;
  floor: number;
}

export interface JoinedRow {
  emp_id: number | null;
  name: string | null;
  dept_id: number | null;
  salary: number | null;
  dept_name: string | null;
  floor: number | null;
}

export interface SqlJoinParams {
  joinType: JoinType;
  condition: string;
}

export type JoinNodeId = 'left-table' | 'right-table' | 'matcher' | 'result';

export type JoinEdgeId = 'left-to-match' | 'right-to-match' | 'match-to-result';

export type JoinRowStatus = 'idle' | 'scanning' | 'matched' | 'unmatched' | 'null-padded';

export interface SqlJoinStep extends BaseStep {
  sqlQuery: string;
  activeNode: JoinNodeId;
  completedNodes: JoinNodeId[];
  errorNode?: JoinNodeId;
  activeEdgeId?: JoinEdgeId;
  packetLabel?: string;
  packetVariant?: FlowVariant;
  leftStatuses: Record<number, JoinRowStatus>;
  rightStatuses: Record<number, JoinRowStatus>;
  resultRows: JoinedRow[];
  statusBadge?: { text: string; color: string };
}
