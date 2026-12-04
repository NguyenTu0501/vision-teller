import { VisualizationModule } from '../../../core/types';
import { BubbleSortControls } from './Controls';
import { generateBubbleSortSteps } from './engine';
import { BubbleSortRenderer } from './Renderer';
import { BubbleSortParams, BubbleSortStep } from './types';

export const bubbleSortVisualization: VisualizationModule<BubbleSortParams, BubbleSortStep> = {
  id: 'bubble-sort',
  domain: 'algorithms',
  title: {
    en: 'Bubble Sort Algorithm',
    vi: 'Thuật toán Bubble Sort (Sắp xếp nổi bọt)',
  },
  description: {
    en: 'Observe how adjacent elements are compared and swapped to bubble the largest value to the end of the array.',
    vi: 'Quan sát cách các cặp phần tử liền kề được so sánh và hoán đổi vị trí để đẩy giá trị lớn nhất về cuối dãy.',
  },
  defaultParams: {
    numbers: [7, 2, 9, 4, 1, 6],
  },
  generateSteps: generateBubbleSortSteps,
  Renderer: BubbleSortRenderer,
  Controls: BubbleSortControls,
};
