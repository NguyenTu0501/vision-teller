import { BaseStep } from '../../../core/types';

export type LinkedListKind = 'singly' | 'doubly' | 'circular';

export type ListOpType = 'insert' | 'update' | 'delete' | 'traverse';

export interface ListOperation {
  type: ListOpType;
  index?: number;
  value?: number;
}

export interface LinkedListParams {
  values: number[];
  operation: ListOperation;
}

export interface ListNodeView {
  id: string;
  value: number;
}

export type ListNodeState = 'idle' | 'active' | 'visited' | 'updated' | 'deleting';

export interface LinkedListStep extends BaseStep {
  kind: LinkedListKind;
  nodes: ListNodeView[];
  nodeStates: Record<number, ListNodeState>;
  activePointerIndex: number | null;
  wrapArrowActive?: boolean;
  outputItems: number[];
  statusBadge?: { text: string; color: string };
}
