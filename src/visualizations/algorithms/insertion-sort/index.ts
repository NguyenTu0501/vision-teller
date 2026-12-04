import { VisualizationModule } from '../../../core/types';
import { InsertionSortControls } from './Controls';
import { generateInsertionSortSteps } from './engine';
import { InsertionSortRenderer } from './Renderer';
import { InsertionSortParams, InsertionSortStep } from './types';

export const insertionSortVisualization: VisualizationModule<
  InsertionSortParams,
  InsertionSortStep
> = {
  id: 'insertion-sort',
  domain: 'algorithms',
  title: {
    en: 'Insertion Sort Algorithm',
    vi: 'Thuật toán Insertion Sort (Sắp xếp chèn)',
  },
  description: {
    en: 'See how Insertion Sort builds the sorted array one element at a time by shifting larger values to the right.',
    vi: 'Xem cách Insertion Sort xây dựng mảng đã sắp xếp từng phần tử một bằng cách dịch các giá trị lớn hơn sang phải.',
  },
  defaultParams: {
    numbers: [12, 11, 13, 5, 6, 9],
  },
  generateSteps: generateInsertionSortSteps,
  Renderer: InsertionSortRenderer,
  Controls: InsertionSortControls,
};
