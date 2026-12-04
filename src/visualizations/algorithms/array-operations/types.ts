import { BaseStep } from '../../../core/types';

export type ArrayOpType = 'insert' | 'update' | 'delete' | 'traverse';

export interface ArrayOperation {
  type: ArrayOpType;
  index?: number;
  value?: number;
}

export interface ArrayParams {
  numbers: number[];
  operation: ArrayOperation;
}

export interface ArrayCell {
  id: string;
  value: number;
}

export type CellState = 'idle' | 'active' | 'shifted' | 'updated' | 'deleting' | 'visited';

export interface ArrayStep extends BaseStep {
  cells: ArrayCell[];
  cellStates: Record<number, CellState>;
  outputItems: number[];
  statusBadge?: { text: string; color: string };
}
