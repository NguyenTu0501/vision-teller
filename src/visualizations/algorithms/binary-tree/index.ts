import { VisualizationModule } from '../../../core/types';
import { BinaryTreeControls } from './Controls';
import { generateBinaryTreeSteps } from './engine';
import { BinaryTreeRenderer } from './Renderer';
import { BinaryTreeParams, BinaryTreeStep } from './types';

export const binaryTreeVisualization: VisualizationModule<
  BinaryTreeParams,
  BinaryTreeStep
> = {
  id: 'binary-tree',
  domain: 'algorithms',
  title: {
    en: 'Binary Search Tree (Insert, Delete, BFT, DFT, BFS, DFS)',
    vi: 'Cây nhị phân tìm kiếm (Thêm, Xoá, BFT, DFT, BFS, DFS)',
  },
  description: {
    en: 'Interactively add or delete nodes (including Root replacement via Inorder Successor) and animate BFT, DFT, BFS, and DFS.',
    vi: 'Thêm/xoá node (kể cả xoá Root bằng con kế thừa Inorder Successor) và mô phỏng duyệt BFT, DFT, tìm kiếm BFS, DFS.',
  },
  defaultParams: {
    nodes: [50, 30, 70, 20, 40, 60, 80],
    operation: { type: 'bft' },
  },
  generateSteps: generateBinaryTreeSteps,
  Renderer: BinaryTreeRenderer,
  Controls: BinaryTreeControls,
};
