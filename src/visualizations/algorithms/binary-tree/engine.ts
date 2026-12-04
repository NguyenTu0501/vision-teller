import {
  BinaryTreeParams,
  BinaryTreeStep,
  TreeNodeSnapshot,
  TreeNodeVisualState,
  TreeOperation,
} from './types';

interface BstNode {
  id: number;
  value: number;
  left: BstNode | null;
  right: BstNode | null;
}

function insertIntoBst(root: BstNode | null, value: number, nextId: () => number): BstNode {
  if (!root) {
    return { id: nextId(), value, left: null, right: null };
  }
  if (value < root.value) {
    root.left = insertIntoBst(root.left, value, nextId);
  } else if (value > root.value) {
    root.right = insertIntoBst(root.right, value, nextId);
  }
  return root;
}

function deleteFromBstSilent(root: BstNode | null, value: number): BstNode | null {
  if (!root) return null;
  if (value < root.value) {
    root.left = deleteFromBstSilent(root.left, value);
    return root;
  }
  if (value > root.value) {
    root.right = deleteFromBstSilent(root.right, value);
    return root;
  }
  if (!root.left) return root.right;
  if (!root.right) return root.left;

  let succ = root.right;
  while (succ.left) succ = succ.left;
  root.value = succ.value;
  root.right = deleteFromBstSilent(root.right, succ.value);
  return root;
}

function buildBst(values: number[]): { root: BstNode | null; nextId: () => number } {
  let idCounter = 1;
  const nextId = () => idCounter++;
  let root: BstNode | null = null;
  for (const v of values) {
    root = insertIntoBst(root, v, nextId);
  }
  return { root, nextId };
}

function serializeLevelOrder(root: BstNode | null): number[] {
  if (!root) return [];
  const res: number[] = [];
  const q: BstNode[] = [root];
  while (q.length > 0) {
    const cur = q.shift()!;
    res.push(cur.value);
    if (cur.left) q.push(cur.left);
    if (cur.right) q.push(cur.right);
  }
  return res;
}

export function getCommittedNodes(params: BinaryTreeParams): number[] {
  const { root, nextId } = buildBst(params.nodes);
  if (params.operation.type === 'insert' && params.operation.value !== undefined) {
    const updated = insertIntoBst(root, params.operation.value, nextId);
    return serializeLevelOrder(updated);
  }
  if (params.operation.type === 'delete' && params.operation.value !== undefined) {
    const updated = deleteFromBstSilent(root, params.operation.value);
    return serializeLevelOrder(updated);
  }
  return serializeLevelOrder(root);
}

function layoutTree(root: BstNode | null): TreeNodeSnapshot[] {
  const result: TreeNodeSnapshot[] = [];
  function walk(
    node: BstNode | null,
    depth: number,
    minX: number,
    maxX: number,
    parentId: number | null
  ) {
    if (!node) return;
    const x = Math.round((minX + maxX) / 2);
    const y = 44 + depth * 64;
    result.push({
      id: node.id,
      value: node.value,
      leftId: node.left?.id ?? null,
      rightId: node.right?.id ?? null,
      depth,
      x,
      y,
      parentId,
    });
    walk(node.left, depth + 1, minX, x, node.id);
    walk(node.right, depth + 1, x, maxX, node.id);
  }
  walk(root, 0, 40, 780, null);
  return result;
}

export function generateBinaryTreeSteps(params: BinaryTreeParams): BinaryTreeStep[] {
  const { root, nextId } = buildBst(params.nodes);
  const op: TreeOperation = params.operation;
  const steps: BinaryTreeStep[] = [];
  let stepIndex = 0;

  const pushStep = (
    currentRoot: BstNode | null,
    patch: Omit<BinaryTreeStep, 'stepIndex' | 'treeNodes'>
  ) => {
    steps.push({
      stepIndex: stepIndex++,
      treeNodes: layoutTree(currentRoot),
      ...patch,
    });
  };

  if (op.type === 'insert' && op.value !== undefined) {
    const val = op.value;
    const states: Record<number, TreeNodeVisualState> = {};

    if (!root) {
      const created = insertIntoBst(null, val, nextId);
      pushStep(created, {
        title: { en: `Insert ${val} as Root`, vi: `Thêm ${val} làm Root` },
        explanation: {
          en: `Tree is empty, so ${val} becomes the new Root node.`,
          vi: `Cây đang rỗng nên ${val} trở thành nút gốc (Root).`,
        },
        nodeStates: { [created.id]: 'found' },
        structureLabel: { en: 'Path', vi: 'Đường đi' },
        structureItems: [val],
        outputItems: [val],
        statusBadge: { text: `INSERTED ${val}`, color: '#10b981' },
      });
      return steps;
    }

    let cur: BstNode | null = root;
    const path: number[] = [];

    while (cur) {
      path.push(cur.value);
      states[cur.id] = 'active';
      const goLeft: boolean = val < cur.value;
      const goRight: boolean = val > cur.value;

      pushStep(root, {
        title: {
          en: `Compare ${val} with Node ${cur.value}`,
          vi: `So sánh ${val} với nút ${cur.value}`,
        },
        explanation: {
          en: goLeft
            ? `${val} < ${cur.value} → move to the left child.`
            : goRight
              ? `${val} > ${cur.value} → move to the right child.`
              : `${val} already exists in the BST — duplicate ignored.`,
          vi: goLeft
            ? `${val} < ${cur.value} → đi sang nhánh trái.`
            : goRight
              ? `${val} > ${cur.value} → đi sang nhánh phải.`
              : `${val} đã tồn tại trong BST — bỏ qua giá trị trùng.`,
        },
        nodeStates: { ...states },
        structureLabel: { en: 'Search Path', vi: 'Đường tìm kiếm' },
        structureItems: [...path],
        outputItems: [],
        statusBadge: { text: `INSERT ${val}`, color: '#38bdf8' },
      });

      states[cur.id] = 'visited';
      if (!goLeft && !goRight) return steps;

      const nextNode: BstNode | null = goLeft ? cur.left : cur.right;
      if (!nextNode) {
        const newNode: BstNode = { id: nextId(), value: val, left: null, right: null };
        if (goLeft) cur.left = newNode;
        else cur.right = newNode;

        pushStep(root, {
          title: {
            en: `Insert ${val} as ${goLeft ? 'Left' : 'Right'} Child of ${cur.value}`,
            vi: `Gắn ${val} làm con ${goLeft ? 'trái' : 'phải'} của ${cur.value}`,
          },
          explanation: {
            en: `Found empty ${goLeft ? 'left' : 'right'} slot under ${cur.value}. Inserted ${val} while preserving BST ordering.`,
            vi: `Tìm thấy vị trí trống bên ${goLeft ? 'trái' : 'phải'} của ${cur.value}. Đã thêm ${val} đúng quy tắc BST.`,
          },
          nodeStates: { ...states, [newNode.id]: 'found' },
          activeEdge: [cur.id, newNode.id],
          structureLabel: { en: 'Search Path', vi: 'Đường tìm kiếm' },
          structureItems: [...path, val],
          outputItems: [val],
          statusBadge: { text: `INSERTED ${val}`, color: '#10b981' },
        });
        return steps;
      }
      cur = nextNode;
    }
    return steps;
  }

  if (op.type === 'delete' && op.value !== undefined) {
    const val = op.value;
    const states: Record<number, TreeNodeVisualState> = {};
    let cur: BstNode | null = root;
    let parent: BstNode | null = null;
    const path: number[] = [];

    while (cur && cur.value !== val) {
      path.push(cur.value);
      states[cur.id] = 'active';
      const goLeft = val < cur.value;
      pushStep(root, {
        title: {
          en: `Search ${val}: Compare with ${cur.value}`,
          vi: `Tìm ${val}: So sánh với ${cur.value}`,
        },
        explanation: {
          en: goLeft ? `${val} < ${cur.value} → search left.` : `${val} > ${cur.value} → search right.`,
          vi: goLeft ? `${val} < ${cur.value} → tìm nhánh trái.` : `${val} > ${cur.value} → tìm nhánh phải.`,
        },
        nodeStates: { ...states },
        structureLabel: { en: 'Search Path', vi: 'Đường tìm kiếm' },
        structureItems: [...path],
        outputItems: [],
        statusBadge: { text: `FIND ${val}`, color: '#f59e0b' },
      });
      states[cur.id] = 'visited';
      parent = cur;
      cur = goLeft ? cur.left : cur.right;
    }

    if (!cur) {
      pushStep(root, {
        title: { en: `Node ${val} Not Found`, vi: `Không tìm thấy nút ${val}` },
        explanation: {
          en: `Reached null — ${val} is not in the tree.`,
          vi: `Đã đi tới nút rỗng — ${val} không tồn tại trong cây.`,
        },
        nodeStates: { ...states },
        structureLabel: { en: 'Search Path', vi: 'Đường tìm kiếm' },
        structureItems: path,
        outputItems: [],
        statusBadge: { text: 'NOT FOUND', color: '#ef4444' },
      });
      return steps;
    }

    const isRoot = cur === root;
    states[cur.id] = 'deleting';
    pushStep(root, {
      title: {
        en: `Found Target ${isRoot ? 'Root ' : ''}Node ${val}`,
        vi: `Tìm thấy ${isRoot ? 'nút gốc (Root) ' : 'nút '} ${val}`,
      },
      explanation: {
        en:
          !cur.left && !cur.right
            ? `Node ${val} is a leaf (0 children) — can be removed directly.`
            : !cur.left || !cur.right
              ? `Node ${val} has 1 child — promote its child to take its place.`
              : `Node ${val} has 2 children — find Inorder Successor (minimum in right subtree) to preserve BST rules.`,
        vi:
          !cur.left && !cur.right
            ? `Nút ${val} là nút lá (0 con) — có thể xóa trực tiếp.`
            : !cur.left || !cur.right
              ? `Nút ${val} có 1 con — đưa nút con lên thay thế.`
              : `Nút ${val} có 2 con — tìm nút kế thừa Inorder (nhỏ nhất bên nhánh phải) để giữ đúng quy tắc BST.`,
      },
      nodeStates: { ...states },
      structureLabel: { en: 'Target', vi: 'Nút cần xóa' },
      structureItems: [val],
      outputItems: [],
      statusBadge: { text: `DELETE ${val}`, color: '#ef4444' },
    });

    if (cur.left && cur.right) {
      let succParent: BstNode = cur;
      let succ: BstNode = cur.right;
      states[succ.id] = 'queued';

      pushStep(root, {
        title: {
          en: `Step Into Right Subtree (${succ.value})`,
          vi: `Đi sang nhánh phải (${succ.value}) tìm con kế thừa`,
        },
        explanation: {
          en: `Move to right child ${succ.value}, then go as far left as possible to find the smallest value > ${val}.`,
          vi: `Đi sang con phải ${succ.value}, sau đó đi hết sang trái để tìm giá trị nhỏ nhất lớn hơn ${val}.`,
        },
        nodeStates: { ...states },
        activeEdge: [cur.id, succ.id],
        structureLabel: { en: 'Successor Search', vi: 'Tìm con kế thừa' },
        structureItems: [succ.value],
        outputItems: [],
        statusBadge: { text: 'FIND SUCCESSOR', color: '#8b5cf6' },
      });

      while (succ.left) {
        succParent = succ;
        succ = succ.left;
        states[succ.id] = 'queued';
        pushStep(root, {
          title: {
            en: `Move Left to ${succ.value}`,
            vi: `Đi sang trái tới ${succ.value}`,
          },
          explanation: {
            en: `Found smaller value ${succ.value} in right subtree.`,
            vi: `Tìm thấy giá trị nhỏ hơn là ${succ.value} ở nhánh phải.`,
          },
          nodeStates: { ...states },
          activeEdge: [succParent.id, succ.id],
          structureLabel: { en: 'Successor Search', vi: 'Tìm con kế thừa' },
          structureItems: [succ.value],
          outputItems: [],
          statusBadge: { text: 'FIND SUCCESSOR', color: '#8b5cf6' },
        });
      }

      states[succ.id] = 'successor';
      pushStep(root, {
        title: {
          en: `Selected Inorder Successor: ${succ.value}`,
          vi: `Chọn con kế thừa Inorder: ${succ.value}`,
        },
        explanation: {
          en: `${succ.value} is the smallest node in the right subtree. Copy ${succ.value} into node ${val} and remove the old ${succ.value} node.`,
          vi: `${succ.value} là nút nhỏ nhất bên nhánh phải. Chép giá trị ${succ.value} lên thay cho ${val} và gỡ nút ${succ.value} cũ.`,
        },
        nodeStates: { ...states },
        structureLabel: { en: 'Successor', vi: 'Con kế thừa' },
        structureItems: [succ.value],
        outputItems: [succ.value],
        statusBadge: { text: `SUCCESSOR ${succ.value}`, color: '#8b5cf6' },
      });

      cur.value = succ.value;
      if (succParent === cur) {
        succParent.right = succ.right;
      } else {
        succParent.left = succ.right;
      }

      pushStep(root, {
        title: {
          en: `Deleted ${val} — ${cur.value} Promoted`,
          vi: `Đã xóa ${val} — ${cur.value} lên thay thế`,
        },
        explanation: {
          en: `BST invariant preserved! All left descendants < ${cur.value} < all right descendants.`,
          vi: `Quy tắc BST được bảo toàn! Mọi nút bên trái < ${cur.value} < mọi nút bên phải.`,
        },
        nodeStates: { [cur.id]: 'found' },
        structureLabel: { en: 'Promoted', vi: 'Đã thay thế' },
        structureItems: [cur.value],
        outputItems: serializeLevelOrder(root),
        statusBadge: { text: 'BST VALID ✓', color: '#10b981' },
      });
      return steps;
    }

    // 0 or 1 child
    const replacement = cur.left ?? cur.right;
    let newRoot = root;
    if (!parent) {
      newRoot = replacement;
    } else if (parent.left === cur) {
      parent.left = replacement;
    } else {
      parent.right = replacement;
    }

    pushStep(newRoot, {
      title: {
        en: `Deleted ${val} — Tree Updated`,
        vi: `Đã xóa ${val} — Cập nhật cây`,
      },
      explanation: {
        en: replacement
          ? `Promoted child ${replacement.value} to replace ${val}. BST remains valid.`
          : `Removed leaf ${val}. BST remains valid.`,
        vi: replacement
          ? `Đưa nút con ${replacement.value} lên thay cho ${val}. Cây vẫn đúng chuẩn BST.`
          : `Đã gỡ nút lá ${val}. Cây vẫn đúng chuẩn BST.`,
      },
      nodeStates: replacement ? { [replacement.id]: 'found' } : {},
      structureLabel: { en: 'Remaining', vi: 'Còn lại' },
      structureItems: serializeLevelOrder(newRoot),
      outputItems: serializeLevelOrder(newRoot),
      statusBadge: { text: 'BST VALID ✓', color: '#10b981' },
    });
    return steps;
  }

  // BFT or BFS (Queue-based)
  if (op.type === 'bft' || op.type === 'bfs') {
    const isSearch = op.type === 'bfs';
    const target = op.value;
    if (!root) return steps;

    const states: Record<number, TreeNodeVisualState> = {};
    const queue: BstNode[] = [root];
    const visited: number[] = [];
    states[root.id] = 'queued';

    pushStep(root, {
      title: {
        en: isSearch ? `BFS Start: Enqueue Root (${root.value})` : `BFT Start: Enqueue Root (${root.value})`,
        vi: isSearch ? `Bắt đầu BFS: Đưa Root (${root.value}) vào Hàng đợi` : `Bắt đầu BFT: Đưa Root (${root.value}) vào Hàng đợi`,
      },
      explanation: {
        en: 'Breadth-First uses a Queue (FIFO) to visit nodes level by level from top to bottom.',
        vi: 'Duyệt theo chiều rộng dùng Hàng đợi (Queue - FIFO) để thăm từng tầng từ trên xuống dưới.',
      },
      nodeStates: { ...states },
      structureLabel: { en: 'Queue (FIFO)', vi: 'Hàng đợi (Queue)' },
      structureItems: queue.map((n) => n.value),
      outputItems: [],
      statusBadge: { text: isSearch ? `BFS ${target}` : 'BFT', color: '#38bdf8' },
    });

    while (queue.length > 0) {
      const cur = queue.shift()!;
      visited.push(cur.value);
      states[cur.id] = 'active';

      if (isSearch && cur.value === target) {
        states[cur.id] = 'found';
        pushStep(root, {
          title: { en: `BFS Found Target ${target}!`, vi: `BFS đã tìm thấy ${target}!` },
          explanation: {
            en: `Dequeued ${cur.value} === ${target}. Search complete in ${visited.length} step(s).`,
            vi: `Lấy ra ${cur.value} === ${target}. Tìm thấy sau ${visited.length} nút đã duyệt.`,
          },
          nodeStates: { ...states },
          structureLabel: { en: 'Queue (FIFO)', vi: 'Hàng đợi (Queue)' },
          structureItems: queue.map((n) => n.value),
          outputItems: [...visited],
          statusBadge: { text: `FOUND ${target}`, color: '#10b981' },
        });
        return steps;
      }

      if (cur.left) {
        queue.push(cur.left);
        states[cur.left.id] = 'queued';
      }
      if (cur.right) {
        queue.push(cur.right);
        states[cur.right.id] = 'queued';
      }

      pushStep(root, {
        title: { en: `Visit ${cur.value} & Enqueue Children`, vi: `Thăm ${cur.value} & Thêm các con vào Queue` },
        explanation: {
          en: `Popped ${cur.value} from front of Queue and enqueued its existing children.`,
          vi: `Lấy ${cur.value} từ đầu Hàng đợi và đưa các nút con của nó vào cuối Hàng đợi.`,
        },
        nodeStates: { ...states },
        structureLabel: { en: 'Queue (FIFO)', vi: 'Hàng đợi (Queue)' },
        structureItems: queue.map((n) => n.value),
        outputItems: [...visited],
        statusBadge: { text: isSearch ? `BFS ${target}` : 'BFT', color: '#38bdf8' },
      });

      states[cur.id] = 'visited';
    }

    pushStep(root, {
      title: {
        en: isSearch ? `BFS: ${target} Not Found` : 'BFT Traversal Complete',
        vi: isSearch ? `BFS: Không tìm thấy ${target}` : 'Hoàn tất duyệt BFT',
      },
      explanation: {
        en: isSearch
          ? `Visited all ${visited.length} nodes; ${target} is not in the tree.`
          : `Level-order traversal order: [${visited.join(' → ')}].`,
        vi: isSearch
          ? `Đã duyệt hết ${visited.length} nút; không có ${target} trong cây.`
          : `Thứ tự duyệt theo tầng (BFT): [${visited.join(' → ')}].`,
      },
      nodeStates: { ...states },
      structureLabel: { en: 'Queue (FIFO)', vi: 'Hàng đợi (Queue)' },
      structureItems: [],
      outputItems: visited,
      statusBadge: { text: isSearch ? 'NOT FOUND' : 'BFT DONE', color: isSearch ? '#ef4444' : '#10b981' },
    });
    return steps;
  }

  // DFT (Preorder, Inorder, Postorder) & DFS (Search)
  const states: Record<number, TreeNodeVisualState> = {};
  const stack: number[] = [];
  const visited: number[] = [];
  let foundTarget = false;
  const isDfsSearch = op.type === 'dfs';
  const target = op.value;

  function dfsWalk(node: BstNode | null, parentId: number | null) {
    if (!node || foundTarget) return;
    stack.push(node.value);
    states[node.id] = 'active';

    const visitNow = () => {
      visited.push(node.value);
      if (isDfsSearch && node.value === target) {
        foundTarget = true;
        states[node.id] = 'found';
        pushStep(root, {
          title: { en: `DFS Found Target ${target}!`, vi: `DFS đã tìm thấy ${target}!` },
          explanation: {
            en: `Found ${target} along the depth-first path!`,
            vi: `Đã tìm thấy ${target} theo nhánh duyệt sâu!`,
          },
          nodeStates: { ...states },
          activeEdge: parentId ? [parentId, node.id] : undefined,
          structureLabel: { en: 'Call Stack', vi: 'Ngăn xếp (Stack)' },
          structureItems: [...stack],
          outputItems: [...visited],
          statusBadge: { text: `FOUND ${target}`, color: '#10b981' },
        });
        return;
      }

      states[node.id] = 'visited';
      pushStep(root, {
        title: { en: `Visit Node ${node.value}`, vi: `Thăm nút ${node.value}` },
        explanation: {
          en: `Recorded ${node.value} in traversal output.`,
          vi: `Ghi nhận ${node.value} vào kết quả duyệt.`,
        },
        nodeStates: { ...states },
        activeEdge: parentId ? [parentId, node.id] : undefined,
        structureLabel: { en: 'Call Stack', vi: 'Ngăn xếp (Stack)' },
        structureItems: [...stack],
        outputItems: [...visited],
        statusBadge: { text: isDfsSearch ? `DFS ${target}` : op.type.toUpperCase(), color: '#8b5cf6' },
      });
    };

    if (op.type === 'dft-preorder' || isDfsSearch) {
      visitNow();
      if (foundTarget) return;
      dfsWalk(node.left, node.id);
      dfsWalk(node.right, node.id);
    } else if (op.type === 'dft-inorder') {
      pushStep(root, {
        title: { en: `Enter ${node.value} (Go Left First)`, vi: `Vào ${node.value} (Đi trái trước)` },
        explanation: {
          en: `Inorder (L-N-R): explore left subtree of ${node.value} before visiting ${node.value}.`,
          vi: `Inorder (Trái-Nút-Phải): đi hết nhánh trái của ${node.value} trước khi thăm ${node.value}.`,
        },
        nodeStates: { ...states },
        activeEdge: parentId ? [parentId, node.id] : undefined,
        structureLabel: { en: 'Call Stack', vi: 'Ngăn xếp (Stack)' },
        structureItems: [...stack],
        outputItems: [...visited],
        statusBadge: { text: 'INORDER', color: '#8b5cf6' },
      });
      dfsWalk(node.left, node.id);
      visitNow();
      dfsWalk(node.right, node.id);
    } else {
      // postorder
      pushStep(root, {
        title: { en: `Enter ${node.value} (Explore Children)`, vi: `Vào ${node.value} (Duyệt 2 con trước)` },
        explanation: {
          en: `Postorder (L-R-N): visit left & right subtrees before ${node.value}.`,
          vi: `Postorder (Trái-Phải-Nút): thăm cả nhánh trái & phải rồi mới thăm ${node.value}.`,
        },
        nodeStates: { ...states },
        activeEdge: parentId ? [parentId, node.id] : undefined,
        structureLabel: { en: 'Call Stack', vi: 'Ngăn xếp (Stack)' },
        structureItems: [...stack],
        outputItems: [...visited],
        statusBadge: { text: 'POSTORDER', color: '#8b5cf6' },
      });
      dfsWalk(node.left, node.id);
      dfsWalk(node.right, node.id);
      visitNow();
    }

    stack.pop();
  }

  dfsWalk(root, null);

  if (!foundTarget) {
    pushStep(root, {
      title: {
        en: isDfsSearch ? `DFS: ${target} Not Found` : 'DFT Traversal Complete',
        vi: isDfsSearch ? `DFS: Không tìm thấy ${target}` : 'Hoàn tất duyệt DFT',
      },
      explanation: {
        en: isDfsSearch
          ? `Explored all nodes; ${target} is not in the tree.`
          : `Depth-first output: [${visited.join(' → ')}].`,
        vi: isDfsSearch
          ? `Đã duyệt hết toàn bộ cây; không tìm thấy ${target}.`
          : `Thứ tự duyệt theo chiều sâu: [${visited.join(' → ')}].`,
      },
      nodeStates: { ...states },
      structureLabel: { en: 'Call Stack', vi: 'Ngăn xếp (Stack)' },
      structureItems: [],
      outputItems: visited,
      statusBadge: { text: isDfsSearch ? 'NOT FOUND' : 'DFT DONE', color: isDfsSearch ? '#ef4444' : '#10b981' },
    });
  }

  return steps;
}
