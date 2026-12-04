import { BaseStep } from '../../../core/types';

export interface MergeSortParams {
  numbers: number[];
}

export interface ArrayItem {
  id: string;
  value: number;
}

export type MergePhase = 'divide' | 'merge' | 'done';

export interface MergeSortStep extends BaseStep {
  items: ArrayItem[];
  phase: MergePhase;
  depth: number;
  activeRange: [number, number] | null;
  leftRange: [number, number] | null;
  rightRange: [number, number] | null;
  comparingIndices: number[];
  placedIndices: number[];
  sortedIndices: number[];
  mergeBuffer: number[];
}
