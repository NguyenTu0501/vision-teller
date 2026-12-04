import { VisualizationModule } from '../core/types';
import { bubbleSortVisualization } from './algorithms/bubble-sort';
import { insertionSortVisualization } from './algorithms/insertion-sort';
import { mergeSortVisualization } from './algorithms/merge-sort';
import { quickSortVisualization } from './algorithms/quick-sort';
import { selectionSortVisualization } from './algorithms/selection-sort';
import { sqlSelectWhereVisualization } from './database/sql-select-where';

// Register new visualization modules here
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const VISUALIZATION_REGISTRY: VisualizationModule<any, any>[] = [
  sqlSelectWhereVisualization,
  bubbleSortVisualization,
  selectionSortVisualization,
  insertionSortVisualization,
  quickSortVisualization,
  mergeSortVisualization,
];
