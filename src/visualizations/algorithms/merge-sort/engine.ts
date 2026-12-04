import { ArrayItem, MergeSortParams, MergeSortStep } from './types';

export function generateMergeSortSteps(params: MergeSortParams): MergeSortStep[] {
  const arr: ArrayItem[] = params.numbers.map((value, idx) => ({
    id: `ms-${idx}-${value}`,
    value,
  }));

  const steps: MergeSortStep[] = [];
  let stepIndex = 0;

  const snapshot = (patch: Omit<MergeSortStep, 'stepIndex' | 'items'>) => {
    steps.push({
      stepIndex: stepIndex++,
      items: arr.map((x) => ({ ...x })),
      ...patch,
    });
  };

  snapshot({
    phase: 'divide',
    depth: 0,
    activeRange: arr.length > 0 ? [0, arr.length - 1] : null,
    leftRange: null,
    rightRange: null,
    comparingIndices: [],
    placedIndices: [],
    sortedIndices: [],
    mergeBuffer: [],
    title: { en: 'Initial Unsorted Array', vi: 'Mảng ban đầu chưa sắp xếp' },
    explanation: {
      en: 'Merge Sort divides the array into halves recursively until each piece has 1 element, then merges them back in sorted order.',
      vi: 'Merge Sort chia đôi mảng liên tục cho đến khi mỗi đoạn chỉ còn 1 phần tử, sau đó trộn (merge) hai nửa đã sắp xếp lại với nhau.',
    },
  });

  function mergeSort(low: number, high: number, depth: number) {
    if (low >= high) return;

    const mid = Math.floor((low + high) / 2);

    snapshot({
      phase: 'divide',
      depth,
      activeRange: [low, high],
      leftRange: [low, mid],
      rightRange: [mid + 1, high],
      comparingIndices: [],
      placedIndices: [],
      sortedIndices: [],
      mergeBuffer: [],
      title: {
        en: `Divide [${low}..${high}] → [${low}..${mid}] & [${mid + 1}..${high}]`,
        vi: `Chia đoạn [${low}..${high}] → [${low}..${mid}] & [${mid + 1}..${high}]`,
      },
      explanation: {
        en: `Split subarray [${low}..${high}] at midpoint ${mid} into Left [${low}..${mid}] and Right [${mid + 1}..${high}].`,
        vi: `Chia đôi đoạn [${low}..${high}] tại vị trí giữa ${mid} thành nửa Trái [${low}..${mid}] và nửa Phải [${mid + 1}..${high}].`,
      },
    });

    mergeSort(low, mid, depth + 1);
    mergeSort(mid + 1, high, depth + 1);

    // Merge step
    const leftSlice = arr.slice(low, mid + 1).map((x) => ({ ...x }));
    const rightSlice = arr.slice(mid + 1, high + 1).map((x) => ({ ...x }));
    const merged: ArrayItem[] = [];
    let p = 0;
    let q = 0;

    snapshot({
      phase: 'merge',
      depth,
      activeRange: [low, high],
      leftRange: [low, mid],
      rightRange: [mid + 1, high],
      comparingIndices: [],
      placedIndices: [],
      sortedIndices: [],
      mergeBuffer: [],
      title: {
        en: `Merge Sorted Halves [${low}..${mid}] & [${mid + 1}..${high}]`,
        vi: `Trộn hai nửa [${low}..${mid}] & [${mid + 1}..${high}]`,
      },
      explanation: {
        en: `Both halves are now sorted. Compare their front elements one by one and collect them in ascending order.`,
        vi: `Cả hai nửa đều đã được sắp xếp. Lần lượt so sánh phần tử đầu của hai nửa để gộp theo thứ tự tăng dần.`,
      },
    });

    while (p < leftSlice.length && q < rightSlice.length) {
      const leftItem = leftSlice[p];
      const rightItem = rightSlice[q];
      const pickLeft = leftItem.value <= rightItem.value;
      const chosen = pickLeft ? leftItem : rightItem;
      merged.push(chosen);

      snapshot({
        phase: 'merge',
        depth,
        activeRange: [low, high],
        leftRange: [low, mid],
        rightRange: [mid + 1, high],
        comparingIndices: [low + p, mid + 1 + q],
        placedIndices: [],
        sortedIndices: [],
        mergeBuffer: merged.map((m) => m.value),
        title: {
          en: `Compare ${leftItem.value} vs ${rightItem.value} → Pick ${chosen.value}`,
          vi: `So sánh ${leftItem.value} và ${rightItem.value} → Chọn ${chosen.value}`,
        },
        explanation: {
          en: `${chosen.value} is smaller (or equal), so append ${chosen.value} to the temporary merge buffer.`,
          vi: `${chosen.value} nhỏ hơn (hoặc bằng), đưa ${chosen.value} vào mảng gộp tạm.`,
        },
      });

      if (pickLeft) p++;
      else q++;
    }

    while (p < leftSlice.length) {
      merged.push(leftSlice[p++]);
    }
    while (q < rightSlice.length) {
      merged.push(rightSlice[q++]);
    }

    for (let k = 0; k < merged.length; k++) {
      arr[low + k] = merged[k];
    }

    const placed = Array.from({ length: high - low + 1 }, (_, k) => low + k);

    snapshot({
      phase: 'merge',
      depth,
      activeRange: [low, high],
      leftRange: null,
      rightRange: null,
      comparingIndices: [],
      placedIndices: placed,
      sortedIndices: depth === 1 ? placed : [],
      mergeBuffer: merged.map((m) => m.value),
      title: {
        en: `Write Merged [${low}..${high}] Back to Array`,
        vi: `Ghi kết quả đã trộn [${low}..${high}] về mảng`,
      },
      explanation: {
        en: `Subarray [${low}..${high}] is now sorted: [${merged.map((m) => m.value).join(', ')}].`,
        vi: `Đoạn [${low}..${high}] đã được trộn hoàn chỉnh: [${merged.map((m) => m.value).join(', ')}].`,
      },
    });
  }

  mergeSort(0, arr.length - 1, 1);

  snapshot({
    phase: 'done',
    depth: 0,
    activeRange: null,
    leftRange: null,
    rightRange: null,
    comparingIndices: [],
    placedIndices: [],
    sortedIndices: arr.map((_, idx) => idx),
    mergeBuffer: [],
    title: { en: 'Array Completely Sorted', vi: 'Mảng đã được sắp xếp hoàn tất' },
    explanation: {
      en: 'All merges are complete! Time complexity: O(n log n) in all cases, Space complexity: O(n).',
      vi: 'Tất cả các bước trộn đã hoàn tất! Độ phức tạp thời gian: O(n log n) ở mọi trường hợp, Bộ nhớ phụ: O(n).',
    },
  });

  return steps;
}
