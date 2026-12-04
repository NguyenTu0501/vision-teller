import { VisualizationModule } from '../../../core/types';
import { LinkedListControls } from '../linked-list-shared/Controls';
import { generateLinkedListSteps } from '../linked-list-shared/engine';
import { LinkedListRenderer } from '../linked-list-shared/Renderer';
import { LinkedListParams, LinkedListStep } from '../linked-list-shared/types';

export const doublyLinkedListVisualization: VisualizationModule<
  LinkedListParams,
  LinkedListStep
> = {
  id: 'doubly-linked-list',
  domain: 'algorithms',
  title: {
    en: 'Doubly Linked List (prev ⇄ next)',
    vi: 'Danh sách liên kết đôi - Doubly Linked List',
  },
  description: {
    en: 'Explore bidirectional prev ⇄ next pointer rewiring when inserting, updating, deleting, and traversing nodes.',
    vi: 'Khám phá cách nối lại cả hai con trỏ prev ⇄ next khi Thêm, Sửa, Xoá và Duyệt các node.',
  },
  defaultParams: {
    values: [10, 20, 30, 40],
    operation: { type: 'traverse' },
  },
  generateSteps: (params) => generateLinkedListSteps('doubly', params),
  Renderer: LinkedListRenderer,
  Controls: LinkedListControls,
};
