import { VisualizationModule } from '../../../core/types';
import { SelectionSortControls } from './Controls';
import { generateSelectionSortSteps } from './engine';
import { SelectionSortRenderer } from './Renderer';
import { SelectionSortParams, SelectionSortStep } from './types';

export const selectionSortVisualization: VisualizationModule<
  SelectionSortParams,
  SelectionSortStep
> = {
  id: 'selection-sort',
  domain: 'algorithms',
  title: {
    en: 'Selection Sort Algorithm',
    vi: 'Thuật toán Selection Sort (Sắp xếp chọn)',
  },
  description: {
    en: 'Watch how Selection Sort scans the unsorted portion to find the minimum value and swaps it into position.',
    vi: 'Quan sát cách Selection Sort tìm phần tử nhỏ nhất ở phần chưa sắp xếp và hoán đổi về đúng vị trí.',
  },
  defaultParams: {
    numbers: [64, 25, 12, 22, 11, 35],
  },
  generateSteps: generateSelectionSortSteps,
  Renderer: SelectionSortRenderer,
  Controls: SelectionSortControls,
};
