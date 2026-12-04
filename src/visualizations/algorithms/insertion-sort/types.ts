import { BaseStep } from '../../../core/types';

export interface InsertionSortParams {
  numbers: number[];
}

export interface ArrayItem {
  id: string;
  value: number;
}

export interface InsertionSortStep extends BaseStep {
  items: ArrayItem[];
  keyIndex: number | null;
  comparingIndex: number | null;
  shiftedIndices: number[];
  sortedIndices: number[];
}
