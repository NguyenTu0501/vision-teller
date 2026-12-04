import { ArrayItem, QuickSortParams, QuickSortStep } from './types';

export function generateQuickSortSteps(params: QuickSortParams): QuickSortStep[] {
  const arr: ArrayItem[] = params.numbers.map((value, idx) => ({
    id: `qs-${idx}-${value}`,
    value,
  }));

  const steps: QuickSortStep[] = [];
  const sortedSet = new Set<number>();
  let stepIndex = 0;

  const snapshot = (
    patch: Omit<QuickSortStep, 'stepIndex' | 'items' | 'sortedIndices'>
  ) => {
    steps.push({
      stepIndex: stepIndex++,
      items: arr.map((x) => ({ ...x })),
      sortedIndices: Array.from(sortedSet),
      ...patch,
    });
  };

  snapshot({
    title: { en: 'Initial Unsorted Array', vi: 'Mảng ban đầu chưa sắp xếp' },
    explanation: {
      en: 'Quick Sort uses Divide & Conquer: choose a Pivot, partition smaller elements to its left and larger ones to its right, then recursively sort both sides.',
      vi: 'Quick Sort áp dụng Chia để trị: chọn một Pivot, phân hoạch các phần tử nhỏ hơn sang trái và lớn hơn sang phải, rồi đệ quy sắp xếp hai nửa.',
    },
    activeRange: arr.length > 0 ? [0, arr.length - 1] : null,
    pivotIndex: null,
    iIndex: null,
    jIndex: null,
    swappedIndices: [],
    depth: 0,
  });

  function swap(a: number, b: number) {
    const tmp = arr[a];
    arr[a] = arr[b];
    arr[b] = tmp;
  }

  function quickSort(low: number, high: number, depth: number) {
    if (low > high) return;

    if (low === high) {
      sortedSet.add(low);
      snapshot({
        title: {
          en: `Single Element at Index ${low} is Sorted`,
          vi: `Phần tử đơn tại vị trí ${low} đã đúng chỗ`,
        },
        explanation: {
          en: `Subarray [${low}..${high}] has only 1 element (${arr[low].value}), so it is already in its final sorted position.`,
          vi: `Đoạn [${low}..${high}] chỉ có 1 phần tử (${arr[low].value}) nên mặc nhiên đã được sắp xếp.`,
        },
        activeRange: [low, high],
        pivotIndex: null,
        iIndex: null,
        jIndex: null,
        swappedIndices: [],
        depth,
      });
      return;
    }

    const pivotVal = arr[high].value;
    let i = low - 1;

    snapshot({
      title: {
        en: `Partition [${low}..${high}] — Pivot = ${pivotVal}`,
        vi: `Phân hoạch [${low}..${high}] — Chọn Pivot = ${pivotVal}`,
      },
      explanation: {
        en: `Choose the last element arr[${high}] = ${pivotVal} as Pivot (Lomuto scheme). Pointer i starts at ${i}.`,
        vi: `Chọn phần tử cuối arr[${high}] = ${pivotVal} làm Pivot (Lomuto). Con trỏ i bắt đầu tại ${i}.`,
      },
      activeRange: [low, high],
      pivotIndex: high,
      iIndex: i >= low ? i : null,
      jIndex: null,
      swappedIndices: [],
      depth,
    });

    for (let j = low; j < high; j++) {
      const leq = arr[j].value <= pivotVal;

      snapshot({
        title: {
          en: `Compare ${arr[j].value} with Pivot (${pivotVal})`,
          vi: `So sánh ${arr[j].value} với Pivot (${pivotVal})`,
        },
        explanation: {
          en: leq
            ? `${arr[j].value} <= ${pivotVal}: increment i to ${i + 1} and move ${arr[j].value} into the <= Pivot region.`
            : `${arr[j].value} > ${pivotVal}: leave it in the > Pivot region and advance j.`,
          vi: leq
            ? `${arr[j].value} <= ${pivotVal}: tăng i lên ${i + 1} và đưa ${arr[j].value} vào vùng <= Pivot.`
            : `${arr[j].value} > ${pivotVal}: giữ nguyên ở vùng > Pivot và tiếp tục tăng j.`,
        },
        activeRange: [low, high],
        pivotIndex: high,
        iIndex: i >= low ? i : null,
        jIndex: j,
        swappedIndices: [],
        depth,
      });

      if (leq) {
        i++;
        if (i !== j) {
          swap(i, j);
          snapshot({
            title: {
              en: `Swap Index ${i} and ${j}`,
              vi: `Hoán đổi vị trí ${i} và ${j}`,
            },
            explanation: {
              en: `Swapped ${arr[j].value} and ${arr[i].value} so elements <= ${pivotVal} stay on the left.`,
              vi: `Hoán đổi ${arr[j].value} và ${arr[i].value} để giữ các phần tử <= ${pivotVal} ở bên trái.`,
            },
            activeRange: [low, high],
            pivotIndex: high,
            iIndex: i,
            jIndex: j,
            swappedIndices: [i, j],
            depth,
          });
        }
      }
    }

    const pivotFinal = i + 1;
    if (pivotFinal !== high) {
      swap(pivotFinal, high);
      snapshot({
        title: {
          en: `Place Pivot ${pivotVal} at Index ${pivotFinal}`,
          vi: `Đưa Pivot ${pivotVal} về vị trí ${pivotFinal}`,
        },
        explanation: {
          en: `Swap Pivot (${pivotVal}) with arr[${pivotFinal}] (${arr[high].value}). All elements left of ${pivotFinal} are <= ${pivotVal}, and right are > ${pivotVal}.`,
          vi: `Hoán đổi Pivot (${pivotVal}) với arr[${pivotFinal}] (${arr[high].value}). Mọi phần tử bên trái ${pivotFinal} đều <= ${pivotVal}, bên phải đều > ${pivotVal}.`,
        },
        activeRange: [low, high],
        pivotIndex: pivotFinal,
        iIndex: i >= low ? i : null,
        jIndex: null,
        swappedIndices: [pivotFinal, high],
        depth,
      });
    }

    sortedSet.add(pivotFinal);
    snapshot({
      title: {
        en: `Pivot ${pivotVal} Locked at Index ${pivotFinal}`,
        vi: `Pivot ${pivotVal} đã cố định tại vị trí ${pivotFinal}`,
      },
      explanation: {
        en: `Index ${pivotFinal} is now in its final sorted position. Recursively sort left [${low}..${pivotFinal - 1}] and right [${pivotFinal + 1}..${high}].`,
        vi: `Vị trí ${pivotFinal} đã cố định vĩnh viễn. Tiếp tục đệ quy sắp xếp nửa trái [${low}..${pivotFinal - 1}] và nửa phải [${pivotFinal + 1}..${high}].`,
      },
      activeRange: [low, high],
      pivotIndex: pivotFinal,
      iIndex: null,
      jIndex: null,
      swappedIndices: [],
      depth,
    });

    quickSort(low, pivotFinal - 1, depth + 1);
    quickSort(pivotFinal + 1, high, depth + 1);
  }

  quickSort(0, arr.length - 1, 1);

  snapshot({
    title: { en: 'Array Completely Sorted', vi: 'Mảng đã được sắp xếp hoàn tất' },
    explanation: {
      en: 'All partitions are complete. Average time complexity: O(n log n), Worst case: O(n²).',
      vi: 'Tất cả các phân hoạch đã hoàn tất. Độ phức tạp trung bình: O(n log n), Xấu nhất: O(n²).',
    },
    activeRange: null,
    pivotIndex: null,
    iIndex: null,
    jIndex: null,
    swappedIndices: [],
    depth: 0,
  });

  return steps;
}
