import { VisualizationModule } from '../../../core/types';
import { LinkedListControls } from '../linked-list-shared/Controls';
import { generateLinkedListSteps } from '../linked-list-shared/engine';
import { LinkedListRenderer } from '../linked-list-shared/Renderer';
import { LinkedListParams, LinkedListStep } from '../linked-list-shared/types';

export const circularLinkedListVisualization: VisualizationModule<
  LinkedListParams,
  LinkedListStep
> = {
  id: 'circular-linked-list',
  domain: 'algorithms',
  title: {
    en: 'Circular Linked List (tail.next → HEAD)',
    vi: 'Danh sách liên kết vòng - Circular Linked List',
  },
  description: {
    en: 'Observe how the tail node loops back to HEAD during Insert, Update, Delete, and Traversal.',
    vi: 'Quan sát cách nút cuối (TAIL) trỏ vòng về HEAD khi Thêm, Sửa, Xoá và Duyệt.',
  },
  defaultParams: {
    values: [10, 20, 30, 40],
    operation: { type: 'traverse' },
  },
  generateSteps: (params) => generateLinkedListSteps('circular', params),
  Renderer: LinkedListRenderer,
  Controls: LinkedListControls,
};
