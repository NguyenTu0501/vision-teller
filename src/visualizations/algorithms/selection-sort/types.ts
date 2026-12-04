import { BaseStep } from '../../../core/types';

export interface SelectionSortParams {
  numbers: number[];
}

export interface ArrayItem {
  id: string;
  value: number;
}

export interface SelectionSortStep extends BaseStep {
  items: ArrayItem[];
  currentIndex: number | null;
  minIndex: number | null;
  scanningIndex: number | null;
  swappedIndices: number[];
  sortedIndices: number[];
}
