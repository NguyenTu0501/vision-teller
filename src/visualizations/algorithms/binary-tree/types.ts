import { BaseStep } from '../../../core/types';

export type TreeOpType =
  | 'insert'
  | 'delete'
  | 'bft'
  | 'dft-preorder'
  | 'dft-inorder'
  | 'dft-postorder'
  | 'bfs'
  | 'dfs';

export interface TreeOperation {
  type: TreeOpType;
  value?: number;
}

export interface BinaryTreeParams {
  nodes: number[];
  operation: TreeOperation;
}

export interface TreeNodeSnapshot {
  id: number;
  value: number;
  leftId: number | null;
  rightId: number | null;
  depth: number;
  x: number;
  y: number;
  parentId: number | null;
}

export type TreeNodeVisualState =
  | 'idle'
  | 'active'
  | 'visited'
  | 'queued'
  | 'successor'
  | 'deleting'
  | 'found';

export interface BinaryTreeStep extends BaseStep {
  treeNodes: TreeNodeSnapshot[];
  nodeStates: Record<number, TreeNodeVisualState>;
  activeEdge?: [number, number];
  structureLabel: { en: string; vi: string };
  structureItems: number[];
  outputItems: number[];
  statusBadge?: { text: string; color: string };
}
