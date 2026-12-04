import { ArrayCell, ArrayParams, ArrayStep, CellState } from './types';

function makeCells(nums: number[]): ArrayCell[] {
  return nums.map((value, idx) => ({ id: `arr-${idx}-${value}`, value }));
}

export function getCommittedArray(params: ArrayParams): number[] {
  const arr = [...params.numbers];
  const { type, index = 0, value = 0 } = params.operation;

  if (type === 'insert') {
    if (arr.length >= 10) return arr;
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

export function generateArraySteps(params: ArrayParams): ArrayStep[] {
  const cells = makeCells(params.numbers);
  const { type, index = 0, value = 0 } = params.operation;
  const steps: ArrayStep[] = [];
  let stepIndex = 0;

  const push = (patch: Omit<ArrayStep, 'stepIndex' | 'cells'>, list = cells) => {
    steps.push({
      stepIndex: stepIndex++,
      cells: list.map((c) => ({ ...c })),
      ...patch,
    });
  };

  if (type === 'insert') {
    if (cells.length >= 10) {
      push({
        title: { en: 'Array Capacity Limit (10)', vi: 'Đạt giới hạn hiển thị (10 phần tử)' },
        explanation: {
          en: 'Delete an element first before inserting more (max 10 elements in this visualizer).',
          vi: 'Hãy xoá bớt phần tử trước khi thêm mới (tối đa 10 phần tử trong mô phỏng).',
        },
        cellStates: {},
        outputItems: cells.map((c) => c.value),
        statusBadge: { text: 'MAX 10', color: '#f59e0b' },
      });
      return steps;
    }

    const targetIdx = Math.max(0, Math.min(index, cells.length));
    push({
      title: {
        en: `Insert ${value} at Index ${targetIdx}`,
        vi: `Chuẩn bị chèn ${value} vào vị trí [${targetIdx}]`,
      },
      explanation: {
        en: `To insert at index ${targetIdx}, elements from ${targetIdx} to ${cells.length - 1} must shift right by 1 slot (O(n)).`,
        vi: `Để chèn vào vị trí [${targetIdx}], các phần tử từ [${targetIdx}] đến [${cells.length - 1}] phải dịch phải 1 ô (O(n)).`,
      },
      cellStates: targetIdx < cells.length ? { [targetIdx]: 'active' } : {},
      outputItems: [],
      statusBadge: { text: `INSERT @${targetIdx}`, color: '#38bdf8' },
    });

    const working = [...cells, { id: `arr-new-${Date.now()}-${value}`, value: 0 }];
    for (let i = working.length - 1; i > targetIdx; i--) {
      working[i] = { ...working[i - 1] };
      push(
        {
          title: { en: `Shift [${i - 1}] → [${i}]`, vi: `Dịch [${i - 1}] → [${i}]` },
          explanation: {
            en: `Moved ${working[i].value} from index ${i - 1} to ${i} to free index ${targetIdx}.`,
            vi: `Dịch giá trị ${working[i].value} từ ô [${i - 1}] sang ô [${i}] để nhường chỗ cho [${targetIdx}].`,
          },
          cellStates: { [i]: 'shifted' },
          outputItems: [],
          statusBadge: { text: 'SHIFT RIGHT', color: '#f59e0b' },
        },
        working
      );
    }

    working[targetIdx] = { id: `arr-ins-${targetIdx}-${value}`, value };
    push(
      {
        title: { en: `Inserted ${value} at [${targetIdx}]`, vi: `Đã chèn ${value} vào [${targetIdx}]` },
        explanation: {
          en: `Placed ${value} at index ${targetIdx}. Array length is now ${working.length}.`,
          vi: `Đã ghi ${value} vào ô [${targetIdx}]. Độ dài mảng hiện là ${working.length}.`,
        },
        cellStates: { [targetIdx]: 'updated' },
        outputItems: working.map((c) => c.value),
        statusBadge: { text: 'INSERTED ✓', color: '#10b981' },
      },
      working
    );
    return steps;
  }

  if (type === 'update') {
    if (index < 0 || index >= cells.length) {
      push({
        title: { en: `Index ${index} Out of Bounds`, vi: `Chỉ số [${index}] nằm ngoài mảng` },
        explanation: {
          en: `Valid indices are 0 to ${cells.length - 1}.`,
          vi: `Chỉ số hợp lệ từ 0 đến ${cells.length - 1}.`,
        },
        cellStates: {},
        outputItems: [],
        statusBadge: { text: 'OUT OF BOUNDS', color: '#ef4444' },
      });
      return steps;
    }

    push({
      title: { en: `Direct O(1) Access to [${index}]`, vi: `Truy cập trực tiếp O(1) tới [${index}]` },
      explanation: {
        en: `Arrays compute memory address (base + ${index} * size) in O(1) time without scanning.`,
        vi: `Mảng tính trực tiếp địa chỉ ô nhớ (base + ${index} * size) trong O(1) mà không cần duyệt.`,
      },
      cellStates: { [index]: 'active' },
      outputItems: [],
      statusBadge: { text: `O(1) ACCESS`, color: '#38bdf8' },
    });

    const updated = cells.map((c, idx) => (idx === index ? { ...c, value } : c));
    push(
      {
        title: { en: `Updated [${index}] = ${value}`, vi: `Đã sửa [${index}] = ${value}` },
        explanation: {
          en: `Overwrote cells[${index}] with ${value}.`,
          vi: `Đã cập nhật giá trị mới ${value} tại ô [${index}].`,
        },
        cellStates: { [index]: 'updated' },
        outputItems: updated.map((c) => c.value),
        statusBadge: { text: 'UPDATED ✓', color: '#10b981' },
      },
      updated
    );
    return steps;
  }

  if (type === 'delete') {
    if (index < 0 || index >= cells.length || cells.length <= 1) {
      push({
        title: {
          en: cells.length <= 1 ? 'Cannot Delete Last Element' : `Index ${index} Out of Bounds`,
          vi: cells.length <= 1 ? 'Không thể xoá phần tử cuối cùng' : `Chỉ số [${index}] không hợp lệ`,
        },
        explanation: {
          en: 'Provide a valid index and keep at least 1 element.',
          vi: 'Hãy chọn chỉ số hợp lệ và giữ ít nhất 1 phần tử.',
        },
        cellStates: {},
        outputItems: [],
        statusBadge: { text: 'INVALID', color: '#ef4444' },
      });
      return steps;
    }

    const removedVal = cells[index].value;
    push({
      title: { en: `Mark [${index}] (${removedVal}) for Deletion`, vi: `Đánh dấu xoá [${index}] (${removedVal})` },
      explanation: {
        en: `Removing index ${index} requires shifting elements ${index + 1}..${cells.length - 1} left by 1 slot (O(n)).`,
        vi: `Xoá ô [${index}] yêu cầu dịch trái các phần tử từ [${index + 1}] đến [${cells.length - 1}] (O(n)).`,
      },
      cellStates: { [index]: 'deleting' },
      outputItems: [],
      statusBadge: { text: `DELETE @${index}`, color: '#ef4444' },
    });

    const working = [...cells];
    for (let i = index; i < working.length - 1; i++) {
      working[i] = { ...working[i + 1] };
      push(
        {
          title: { en: `Shift [${i + 1}] → [${i}]`, vi: `Dịch [${i + 1}] → [${i}]` },
          explanation: {
            en: `Moved ${working[i].value} left from index ${i + 1} to ${i}.`,
            vi: `Dịch ${working[i].value} sang trái từ ô [${i + 1}] về ô [${i}].`,
          },
          cellStates: { [i]: 'shifted' },
          outputItems: [],
          statusBadge: { text: 'SHIFT LEFT', color: '#f59e0b' },
        },
        working
      );
    }

    working.pop();
    push(
      {
        title: { en: `Deleted ${removedVal} — Length ${working.length}`, vi: `Đã xoá ${removedVal} — Còn ${working.length} phần tử` },
        explanation: {
          en: `Array compacted with ${working.length} contiguous elements.`,
          vi: `Mảng đã được thu gọn liên tiếp với ${working.length} phần tử.`,
        },
        cellStates: {},
        outputItems: working.map((c) => c.value),
        statusBadge: { text: 'DELETED ✓', color: '#10b981' },
      },
      working
    );
    return steps;
  }

  // Traverse
  const states: Record<number, CellState> = {};
  const visited: number[] = [];
  for (let i = 0; i < cells.length; i++) {
    states[i] = 'active';
    visited.push(cells[i].value);
    push({
      title: { en: `Visit Index [${i}] = ${cells[i].value}`, vi: `Duyệt ô [${i}] = ${cells[i].value}` },
      explanation: {
        en: `Read contiguous slot [${i}] at offset +${i * 4} bytes: value = ${cells[i].value}.`,
        vi: `Đọc ô nhớ liên tiếp [${i}] (offset +${i * 4} bytes): giá trị = ${cells[i].value}.`,
      },
      cellStates: { ...states },
      outputItems: [...visited],
      statusBadge: { text: `INDEX ${i}`, color: '#38bdf8' },
    });
    states[i] = 'visited';
  }

  push({
    title: { en: 'Array Traversal Complete', vi: 'Hoàn tất duyệt mảng' },
    explanation: {
      en: `Traversed all ${cells.length} elements in O(n) time.`,
      vi: `Đã duyệt toàn bộ ${cells.length} phần tử với độ phức tạp O(n).`,
    },
    cellStates: { ...states },
    outputItems: visited,
    statusBadge: { text: 'DONE ✓', color: '#10b981' },
  });

  return steps;
}
