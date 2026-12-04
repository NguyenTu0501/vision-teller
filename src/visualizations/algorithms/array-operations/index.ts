import { VisualizationModule } from '../../../core/types';
import { ArrayControls } from './Controls';
import { generateArraySteps } from './engine';
import { ArrayRenderer } from './Renderer';
import { ArrayParams, ArrayStep } from './types';

export const arrayOperationsVisualization: VisualizationModule<ArrayParams, ArrayStep> = {
  id: 'array-operations',
  domain: 'algorithms',
  title: {
    en: 'Array (Insert, Update, Delete, Traverse)',
    vi: 'Mảng - Array (Thêm, Sửa, Xoá, Duyệt)',
  },
  description: {
    en: 'Explore O(1) indexed access vs O(n) element shifting during Insert, Update, Delete, and Traversal on contiguous memory.',
    vi: 'Khám phá truy cập O(1) theo chỉ số và dịch chuyển O(n) khi Thêm, Sửa, Xoá và Duyệt trên vùng nhớ liên tiếp.',
  },
  defaultParams: {
    numbers: [12, 25, 38, 44, 57],
    operation: { type: 'traverse' },
  },
  generateSteps: generateArraySteps,
  Renderer: ArrayRenderer,
  Controls: ArrayControls,
};
