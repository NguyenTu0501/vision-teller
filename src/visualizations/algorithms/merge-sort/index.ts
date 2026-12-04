import { VisualizationModule } from '../../../core/types';
import { MergeSortControls } from './Controls';
import { generateMergeSortSteps } from './engine';
import { MergeSortRenderer } from './Renderer';
import { MergeSortParams, MergeSortStep } from './types';

export const mergeSortVisualization: VisualizationModule<MergeSortParams, MergeSortStep> = {
  id: 'merge-sort',
  domain: 'algorithms',
  title: {
    en: 'Merge Sort Algorithm',
    vi: 'Thuật toán Merge Sort (Sắp xếp trộn)',
  },
  description: {
    en: 'Visualize recursive splitting into Left/Right halves and merging them back in sorted order via a temporary buffer.',
    vi: 'Trực quan hóa quá trình chia đôi đệ quy thành nửa Trái/Phải và trộn lại theo thứ tự tăng dần qua mảng gộp tạm.',
  },
  defaultParams: {
    numbers: [38, 27, 43, 3, 9, 82, 10, 19],
  },
  generateSteps: generateMergeSortSteps,
  Renderer: MergeSortRenderer,
  Controls: MergeSortControls,
};
