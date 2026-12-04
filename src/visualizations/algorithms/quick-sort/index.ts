import { VisualizationModule } from '../../../core/types';
import { QuickSortControls } from './Controls';
import { generateQuickSortSteps } from './engine';
import { QuickSortRenderer } from './Renderer';
import { QuickSortParams, QuickSortStep } from './types';

export const quickSortVisualization: VisualizationModule<QuickSortParams, QuickSortStep> = {
  id: 'quick-sort',
  domain: 'algorithms',
  title: {
    en: 'Quick Sort Algorithm',
    vi: 'Thuật toán Quick Sort (Sắp xếp nhanh)',
  },
  description: {
    en: 'Explore Divide & Conquer partitioning with a Pivot, i/j pointers, and recursive subarrays.',
    vi: 'Khám phá thuật toán Chia để trị qua quá trình chọn Pivot, phân hoạch với hai con trỏ i/j và đệ quy từng đoạn.',
  },
  defaultParams: {
    numbers: [38, 27, 43, 3, 9, 82, 10],
  },
  generateSteps: generateQuickSortSteps,
  Renderer: QuickSortRenderer,
  Controls: QuickSortControls,
};
