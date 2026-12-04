import { ArrayItem, SelectionSortParams, SelectionSortStep } from './types';

export function generateSelectionSortSteps(params: SelectionSortParams): SelectionSortStep[] {
  const arr: ArrayItem[] = params.numbers.map((value, idx) => ({
    id: `sel-${idx}-${value}`,
    value,
  }));

  const steps: SelectionSortStep[] = [];
  const sortedIndices: number[] = [];
  let stepIndex = 0;

  steps.push({
    stepIndex: stepIndex++,
    title: { en: 'Initial Unsorted Array', vi: 'Mảng ban đầu chưa sắp xếp' },
    explanation: {
      en: 'Selection Sort repeatedly finds the minimum element from the unsorted suffix and places it at the beginning.',
      vi: 'Selection Sort lặp đi lặp lại việc tìm phần tử nhỏ nhất trong phần chưa sắp xếp và đưa về đầu dãy.',
    },
    items: arr.map((x) => ({ ...x })),
    currentIndex: null,
    minIndex: null,
    scanningIndex: null,
    swappedIndices: [],
    sortedIndices: [],
  });

  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;

    steps.push({
      stepIndex: stepIndex++,
      title: {
        en: `Pass ${i + 1}: Assume Min at Index ${i}`,
        vi: `Lượt ${i + 1}: Giả sử Min tại vị trí ${i}`,
      },
      explanation: {
        en: `Start pass ${i + 1} by assuming arr[${i}] = ${arr[i].value} is the minimum in the unsorted region.`,
        vi: `Bắt đầu lượt ${i + 1} bằng cách tạm coi arr[${i}] = ${arr[i].value} là nhỏ nhất trong đoạn chưa sắp xếp.`,
      },
      items: arr.map((x) => ({ ...x })),
      currentIndex: i,
      minIndex: minIdx,
      scanningIndex: null,
      swappedIndices: [],
      sortedIndices: [...sortedIndices],
    });

    for (let j = i + 1; j < n; j++) {
      const isSmaller = arr[j].value < arr[minIdx].value;

      steps.push({
        stepIndex: stepIndex++,
        title: {
          en: `Compare ${arr[j].value} with Current Min (${arr[minIdx].value})`,
          vi: `So sánh ${arr[j].value} với Min hiện tại (${arr[minIdx].value})`,
        },
        explanation: {
          en: isSmaller
            ? `${arr[j].value} < ${arr[minIdx].value}, so we update the minimum index to ${j}.`
            : `${arr[j].value} >= ${arr[minIdx].value}, keep current minimum at index ${minIdx}.`,
          vi: isSmaller
            ? `${arr[j].value} < ${arr[minIdx].value}, cập nhật vị trí Min mới là ${j}.`
            : `${arr[j].value} >= ${arr[minIdx].value}, giữ nguyên vị trí Min tại ${minIdx}.`,
        },
        items: arr.map((x) => ({ ...x })),
        currentIndex: i,
        minIndex: isSmaller ? j : minIdx,
        scanningIndex: j,
        swappedIndices: [],
        sortedIndices: [...sortedIndices],
      });

      if (isSmaller) {
        minIdx = j;
      }
    }

    if (minIdx !== i) {
      const temp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = temp;

      steps.push({
        stepIndex: stepIndex++,
        title: {
          en: `Swap Index ${i} and Min Index ${minIdx}`,
          vi: `Hoán đổi vị trí ${i} và Min (${minIdx})`,
        },
        explanation: {
          en: `Swap ${arr[minIdx].value} and ${arr[i].value} so the smallest element (${arr[i].value}) moves into sorted position ${i}.`,
          vi: `Hoán đổi ${arr[minIdx].value} và ${arr[i].value} để đưa giá trị nhỏ nhất (${arr[i].value}) về đúng vị trí ${i}.`,
        },
        items: arr.map((x) => ({ ...x })),
        currentIndex: i,
        minIndex: null,
        scanningIndex: null,
        swappedIndices: [i, minIdx],
        sortedIndices: [...sortedIndices],
      });
    }

    sortedIndices.push(i);
  }

  if (n > 0) {
    sortedIndices.push(n - 1);
  }

  steps.push({
    stepIndex: stepIndex++,
    title: { en: 'Array Completely Sorted', vi: 'Mảng đã được sắp xếp hoàn tất' },
    explanation: {
      en: 'Every element is now in its final ascending order. Time complexity: O(n²), Space complexity: O(1).',
      vi: 'Tất cả phần tử đã nằm đúng thứ tự tăng dần. Độ phức tạp thời gian: O(n²), Bộ nhớ: O(1).',
    },
    items: arr.map((x) => ({ ...x })),
    currentIndex: null,
    minIndex: null,
    scanningIndex: null,
    swappedIndices: [],
    sortedIndices: [...sortedIndices],
  });

  return steps;
}
