import { BaseStep } from '../../../core/types';

export interface QuickSortParams {
  numbers: number[];
}

export interface ArrayItem {
  id: string;
  value: number;
}

export interface QuickSortStep extends BaseStep {
  items: ArrayItem[];
  activeRange: [number, number] | null;
  pivotIndex: number | null;
  iIndex: number | null;
  jIndex: number | null;
  swappedIndices: number[];
  sortedIndices: number[];
  depth: number;
}
