import { VisualizationModule } from '../../../core/types';
import { LinkedListControls } from '../linked-list-shared/Controls';
import { generateLinkedListSteps } from '../linked-list-shared/engine';
import { LinkedListRenderer } from '../linked-list-shared/Renderer';
import { LinkedListParams, LinkedListStep } from '../linked-list-shared/types';

export const singlyLinkedListVisualization: VisualizationModule<
  LinkedListParams,
  LinkedListStep
> = {
  id: 'singly-linked-list',
  domain: 'algorithms',
  title: {
    en: 'Singly Linked List (Insert, Update, Delete, Traverse)',
    vi: 'Danh sách liên kết đơn - Singly Linked List',
  },
  description: {
    en: 'Step through pointer-based Insert, Update, Delete, and Traversal where each node points forward via next → null.',
    vi: 'Theo dõi thao tác Thêm, Sửa, Xoá và Duyệt qua con trỏ một chiều next → null.',
  },
  defaultParams: {
    values: [10, 20, 30, 40],
    operation: { type: 'traverse' },
  },
  generateSteps: (params) => generateLinkedListSteps('singly', params),
  Renderer: LinkedListRenderer,
  Controls: LinkedListControls,
};
