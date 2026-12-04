import { BaseStep } from '../../../core/types';

export interface BubbleSortParams {
  numbers: number[];
}

export interface ArrayItem {
  id: string;
  value: number;
}

export interface BubbleSortStep extends BaseStep {
  items: ArrayItem[];
  comparingIndices: number[];
  swappedIndices: number[];
  sortedIndices: number[];
}
