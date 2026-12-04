import { VisualizationModule } from '../core/types';
import { binaryTreeVisualization } from './algorithms/binary-tree';
import { bubbleSortVisualization } from './algorithms/bubble-sort';
import { insertionSortVisualization } from './algorithms/insertion-sort';
import { mergeSortVisualization } from './algorithms/merge-sort';
import { quickSortVisualization } from './algorithms/quick-sort';
import { selectionSortVisualization } from './algorithms/selection-sort';
import { sqlDeleteVisualization } from './database/sql-delete';
import { sqlInsertVisualization } from './database/sql-insert';
import { sqlSelectWhereVisualization } from './database/sql-select-where';
import { sqlUpdateVisualization } from './database/sql-update';

// Register new visualization modules here
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const VISUALIZATION_REGISTRY: VisualizationModule<any, any>[] = [
  binaryTreeVisualization,
  sqlSelectWhereVisualization,
  sqlInsertVisualization,
  sqlUpdateVisualization,
  sqlDeleteVisualization,
  bubbleSortVisualization,
  selectionSortVisualization,
  insertionSortVisualization,
  quickSortVisualization,
  mergeSortVisualization,
];
