import { VisualizationModule } from '../core/types';
import { arrayOperationsVisualization } from './algorithms/array-operations';
import { binaryTreeVisualization } from './algorithms/binary-tree';
import { bubbleSortVisualization } from './algorithms/bubble-sort';
import { circularLinkedListVisualization } from './algorithms/circular-linked-list';
import { doublyLinkedListVisualization } from './algorithms/doubly-linked-list';
import { insertionSortVisualization } from './algorithms/insertion-sort';
import { mergeSortVisualization } from './algorithms/merge-sort';
import { quickSortVisualization } from './algorithms/quick-sort';
import { selectionSortVisualization } from './algorithms/selection-sort';
import { singlyLinkedListVisualization } from './algorithms/singly-linked-list';
import { sqlAggregateGroupByVisualization } from './database/sql-aggregate-groupby';
import { sqlDeleteVisualization } from './database/sql-delete';
import { sqlInsertVisualization } from './database/sql-insert';
import { sqlJoinVisualization } from './database/sql-join';
import { sqlSelectWhereVisualization } from './database/sql-select-where';
import { sqlUpdateVisualization } from './database/sql-update';

// Register new visualization modules here
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const VISUALIZATION_REGISTRY: VisualizationModule<any, any>[] = [
  sqlAggregateGroupByVisualization,
  sqlJoinVisualization,
  arrayOperationsVisualization,
  singlyLinkedListVisualization,
  doublyLinkedListVisualization,
  circularLinkedListVisualization,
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
