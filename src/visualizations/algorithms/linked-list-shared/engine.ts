import {
  LinkedListKind,
  LinkedListParams,
  LinkedListStep,
  ListNodeState,
  ListNodeView,
} from './types';

function makeNodes(vals: number[]): ListNodeView[] {
  return vals.map((value, idx) => ({ id: `ll-${idx}-${value}`, value }));
}

export function getCommittedList(params: LinkedListParams): number[] {
  const arr = [...params.values];
  const { type, index = 0, value = 0 } = params.operation;

  if (type === 'insert') {
    if (arr.length >= 8) return arr;
    const clamped = Math.max(0, Math.min(index, arr.length));
    arr.splice(clamped, 0, value);
    return arr;
  }
  if (type === 'update') {
    if (index >= 0 && index < arr.length) {
      arr[index] = value;
    }
    return arr;
  }
  if (type === 'delete') {
    if (index >= 0 && index < arr.length && arr.length > 1) {
      arr.splice(index, 1);
    }
    return arr;
  }
  return arr;
}

export function generateLinkedListSteps(
  kind: LinkedListKind,
  params: LinkedListParams
): LinkedListStep[] {
  const nodes = makeNodes(params.values);
  const { type, index = 0, value = 0 } = params.operation;
  const steps: LinkedListStep[] = [];
  let stepIndex = 0;

  const push = (
    patch: Omit<LinkedListStep, 'stepIndex' | 'kind' | 'nodes'>,
    list = nodes
  ) => {
    steps.push({
      stepIndex: stepIndex++,
      kind,
      nodes: list.map((n) => ({ ...n })),
      ...patch,
    });
  };

  if (type === 'insert') {
    if (nodes.length >= 8) {
      push({
        title: { en: 'List Limit Reached (8 Nodes)', vi: 'Đạt giới hạn hiển thị (8 Node)' },
        explanation: {
          en: 'Delete a node before inserting more (max 8 nodes in this visualizer).',
          vi: 'Hãy xoá bớt node trước khi thêm mới (tối đa 8 node trong mô phỏng).',
        },
        nodeStates: {},
        activePointerIndex: null,
        outputItems: nodes.map((n) => n.value),
        statusBadge: { text: 'MAX 8', color: '#f59e0b' },
      });
      return steps;
    }

    const targetIdx = Math.max(0, Math.min(index, nodes.length));
    const states: Record<number, ListNodeState> = {};

    for (let i = 0; i < targetIdx; i++) {
      states[i] = 'active';
      push({
        title: {
          en: `Traverse to Index ${i} (val=${nodes[i].value})`,
          vi: `Duyệt qua Node [${i}] (val=${nodes[i].value})`,
        },
        explanation: {
          en: `Follow next pointer from HEAD toward insertion point ${targetIdx}.`,
          vi: `Đi theo con trỏ next từ HEAD để tới vị trí cần chèn [${targetIdx}].`,
        },
        nodeStates: { ...states },
        activePointerIndex: i,
        outputItems: [],
        statusBadge: { text: `SEEK @${targetIdx}`, color: '#38bdf8' },
      });
      states[i] = 'visited';
    }

    const updated = [...nodes];
    updated.splice(targetIdx, 0, { id: `ll-ins-${Date.now()}-${value}`, value });

    const pointerNoteEn =
      kind === 'doubly'
        ? 'Updated both prev and next pointers on adjacent nodes.'
        : kind === 'circular'
          ? 'Updated next pointers and ensured tail.next points back to HEAD.'
          : 'Updated predecessor.next to point to the new node.';
    const pointerNoteVi =
      kind === 'doubly'
        ? 'Đã cập nhật cả 2 con trỏ prev và next cho các node liền kề.'
        : kind === 'circular'
          ? 'Đã cập nhật con trỏ next và giữ tail.next trỏ vòng về HEAD.'
          : 'Đã trỏ next của node trước vào node mới.';

    push(
      {
        title: { en: `Inserted ${value} at Position ${targetIdx}`, vi: `Đã chèn ${value} tại vị trí [${targetIdx}]` },
        explanation: { en: pointerNoteEn, vi: pointerNoteVi },
        nodeStates: { [targetIdx]: 'updated' },
        activePointerIndex: targetIdx,
        wrapArrowActive: kind === 'circular' && (targetIdx === 0 || targetIdx === updated.length - 1),
        outputItems: updated.map((n) => n.value),
        statusBadge: { text: 'INSERTED ✓', color: '#10b981' },
      },
      updated
    );
    return steps;
  }

  if (type === 'update') {
    if (index < 0 || index >= nodes.length) {
      push({
        title: { en: `Index ${index} Out of Bounds`, vi: `Vị trí [${index}] không hợp lệ` },
        explanation: {
          en: `Valid positions are 0 to ${nodes.length - 1}.`,
          vi: `Vị trí hợp lệ từ 0 đến ${nodes.length - 1}.`,
        },
        nodeStates: {},
        activePointerIndex: null,
        outputItems: [],
        statusBadge: { text: 'INVALID', color: '#ef4444' },
      });
      return steps;
    }

    const states: Record<number, ListNodeState> = {};
    for (let i = 0; i <= index; i++) {
      states[i] = 'active';
      push({
        title: {
          en: `Walk Pointer to [${i}] (${nodes[i].value})`,
          vi: `Di chuyển con trỏ tới [${i}] (${nodes[i].value})`,
        },
        explanation: {
          en:
            i < index
              ? `Linked lists have no O(1) index — follow next pointer from node ${i}.`
              : `Reached target node [${index}] in O(n) steps.`,
          vi:
            i < index
              ? `Danh sách liên kết không truy cập thẳng O(1) được — đi tiếp theo con trỏ next.`
              : `Đã tới node mục tiêu [${index}] sau ${i + 1} bước.`,
        },
        nodeStates: { ...states },
        activePointerIndex: i,
        outputItems: [],
        statusBadge: { text: `WALK ${i}/${index}`, color: '#38bdf8' },
      });
      states[i] = 'visited';
    }

    const updated = nodes.map((n, idx) => (idx === index ? { ...n, value } : n));
    push(
      {
        title: { en: `Updated Node [${index}] = ${value}`, vi: `Đã sửa Node [${index}] = ${value}` },
        explanation: {
          en: `Replaced node [${index}] payload with ${value}; pointers remain unchanged.`,
          vi: `Đã cập nhật giá trị của node [${index}] thành ${value}; các con trỏ giữ nguyên.`,
        },
        nodeStates: { [index]: 'updated' },
        activePointerIndex: index,
        outputItems: updated.map((n) => n.value),
        statusBadge: { text: 'UPDATED ✓', color: '#10b981' },
      },
      updated
    );
    return steps;
  }

  if (type === 'delete') {
    if (index < 0 || index >= nodes.length || nodes.length <= 1) {
      push({
        title: {
          en: nodes.length <= 1 ? 'Cannot Delete Last Node' : `Index ${index} Out of Bounds`,
          vi: nodes.length <= 1 ? 'Không thể xoá Node cuối cùng' : `Vị trí [${index}] không hợp lệ`,
        },
        explanation: {
          en: 'Choose a valid index and keep at least 1 node.',
          vi: 'Hãy chọn vị trí hợp lệ và giữ ít nhất 1 node.',
        },
        nodeStates: {},
        activePointerIndex: null,
        outputItems: [],
        statusBadge: { text: 'INVALID', color: '#ef4444' },
      });
      return steps;
    }

    const states: Record<number, ListNodeState> = {};
    for (let i = 0; i < index; i++) {
      states[i] = 'active';
      push({
        title: { en: `Walk to Predecessor [${i}]`, vi: `Duyệt tới Node [${i}]` },
        explanation: {
          en: `Step through node [${i}] (${nodes[i].value}) toward target [${index}].`,
          vi: `Đi qua node [${i}] (${nodes[i].value}) để tới vị trí xoá [${index}].`,
        },
        nodeStates: { ...states },
        activePointerIndex: i,
        outputItems: [],
        statusBadge: { text: `SEEK @${index}`, color: '#f59e0b' },
      });
      states[i] = 'visited';
    }

    const removedVal = nodes[index].value;
    push({
      title: { en: `Bypass & Mark Node [${index}] (${removedVal})`, vi: `Ngắt liên kết & Xoá Node [${index}] (${removedVal})` },
      explanation: {
        en:
          kind === 'doubly'
            ? `Rewire prev.next and next.prev around node ${removedVal}.`
            : kind === 'circular'
              ? `Rewire pointer around ${removedVal} and keep tail.next pointing to HEAD.`
              : `Rewire predecessor.next to skip ${removedVal}.`,
        vi:
          kind === 'doubly'
            ? `Nối lại con trỏ prev.next và next.prev bỏ qua node ${removedVal}.`
            : kind === 'circular'
              ? `Nối lại con trỏ bỏ qua ${removedVal} và đảm bảo tail.next vẫn trỏ về HEAD.`
              : `Trỏ next của node trước bỏ qua ${removedVal}.`,
      },
      nodeStates: { ...states, [index]: 'deleting' },
      activePointerIndex: index,
      wrapArrowActive: kind === 'circular' && (index === 0 || index === nodes.length - 1),
      outputItems: [],
      statusBadge: { text: `DELETE ${removedVal}`, color: '#ef4444' },
    });

    const remaining = nodes.filter((_, idx) => idx !== index);
    push(
      {
        title: { en: `Deleted ${removedVal} — ${remaining.length} Nodes Left`, vi: `Đã xoá ${removedVal} — Còn ${remaining.length} Node` },
        explanation: {
          en: `Node ${removedVal} removed cleanly from memory.`,
          vi: `Đã gỡ hoàn toàn node ${removedVal} khỏi danh sách liên kết.`,
        },
        nodeStates: {},
        activePointerIndex: null,
        outputItems: remaining.map((n) => n.value),
        statusBadge: { text: 'DELETED ✓', color: '#10b981' },
      },
      remaining
    );
    return steps;
  }

  // Traverse
  const states: Record<number, ListNodeState> = {};
  const visited: number[] = [];
  for (let i = 0; i < nodes.length; i++) {
    states[i] = 'active';
    visited.push(nodes[i].value);
    push({
      title: {
        en: `Visit Node [${i}] = ${nodes[i].value}`,
        vi: `Thăm Node [${i}] = ${nodes[i].value}`,
      },
      explanation: {
        en:
          i === 0
            ? `Start at HEAD (${nodes[0].value}).`
            : kind === 'doubly'
              ? `Followed next pointer from [${i - 1}] (can also go back via prev).`
              : `Followed next pointer from [${i - 1}] to [${i}].`,
        vi:
          i === 0
            ? `Bắt đầu từ HEAD (${nodes[0].value}).`
            : kind === 'doubly'
              ? `Đi theo con trỏ next từ [${i - 1}] (có thể lùi lại bằng prev).`
              : `Đi theo con trỏ next từ [${i - 1}] tới [${i}].`,
      },
      nodeStates: { ...states },
      activePointerIndex: i,
      outputItems: [...visited],
      statusBadge: { text: `NODE ${i}`, color: '#38bdf8' },
    });
    states[i] = 'visited';
  }

  if (kind === 'circular') {
    push({
      title: { en: 'Circular Wrap: tail.next → HEAD', vi: 'Vòng lặp: tail.next → HEAD' },
      explanation: {
        en: `In a Circular Linked List, the tail (${nodes[nodes.length - 1].value}) points back to HEAD (${nodes[0].value}) instead of null.`,
        vi: `Ở Circular Linked List, nút cuối (${nodes[nodes.length - 1].value}) trỏ vòng về HEAD (${nodes[0].value}) thay vì null.`,
      },
      nodeStates: { ...states, 0: 'updated' },
      activePointerIndex: 0,
      wrapArrowActive: true,
      outputItems: visited,
      statusBadge: { text: 'LOOP → HEAD', color: '#8b5cf6' },
    });
  } else {
    push({
      title: { en: 'Reached NULL — Traversal Complete', vi: 'Chạm NULL — Hoàn tất duyệt' },
      explanation: {
        en: `Traversed ${nodes.length} nodes: [${visited.join(' → ')} → null].`,
        vi: `Đã duyệt xong ${nodes.length} node: [${visited.join(' → ')} → null].`,
      },
      nodeStates: { ...states },
      activePointerIndex: null,
      outputItems: visited,
      statusBadge: { text: 'DONE ✓', color: '#10b981' },
    });
  }

  return steps;
}
