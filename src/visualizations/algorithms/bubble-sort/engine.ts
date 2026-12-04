import { ArrayItem, BubbleSortParams, BubbleSortStep } from './types';

export function generateBubbleSortSteps(params: BubbleSortParams): BubbleSortStep[] {
  const steps: BubbleSortStep[] = [];
  const arr: ArrayItem[] = params.numbers.map((value, idx) => ({
    id: `item-${idx}-${value}`,
    value,
  }));

  const sortedIndices: number[] = [];
  let stepIndex = 0;

  steps.push({
    stepIndex: stepIndex++,
    title: {
      en: 'Initial Array State',
      vi: 'Trạng thái mảng ban đầu',
    },
    explanation: {
      en: `Array has ${arr.length} elements. Adjacent pairs will be compared to bubble the largest value to the end on each pass.`,
      vi: `Mảng gồm ${arr.length} phần tử. Thuật toán duyệt từng cặp liền kề để đẩy phần tử lớn nhất nổi dần về cuối mảng.`,
    },
    items: arr.map((x) => ({ ...x })),
    comparingIndices: [],
    swappedIndices: [],
    sortedIndices: [],
  });

  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      const a = arr[j].value;
      const b = arr[j + 1].value;
      const shouldSwap = a > b;

      steps.push({
        stepIndex: stepIndex++,
        title: {
          en: `Compare indices ${j} and ${j + 1}`,
          vi: `So sánh vị trí ${j} và ${j + 1}`,
        },
        explanation: {
          en: shouldSwap
            ? `Comparing ${a} and ${b}. Since ${a} > ${b}, they must swap positions.`
            : `Comparing ${a} and ${b}. Since ${a} <= ${b}, keep their current order.`,
          vi: shouldSwap
            ? `So sánh ${a} và ${b}. Vì ${a} > ${b} nên cần hoán đổi vị trí.`
            : `So sánh ${a} và ${b}. Vì ${a} <= ${b} nên giữ nguyên thứ tự.`,
        },
        items: arr.map((x) => ({ ...x })),
        comparingIndices: [j, j + 1],
        swappedIndices: [],
        sortedIndices: [...sortedIndices],
      });

      if (shouldSwap) {
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;

        steps.push({
          stepIndex: stepIndex++,
          title: {
            en: 'Swap Elements',
            vi: 'Hoán đổi vị trí',
          },
          explanation: {
            en: `Swapped ${a} and ${b}.`,
            vi: `Đã đổi chỗ ${a} và ${b}.`,
          },
          items: arr.map((x) => ({ ...x })),
          comparingIndices: [],
          swappedIndices: [j, j + 1],
          sortedIndices: [...sortedIndices],
        });
      }
    }
    sortedIndices.push(n - i - 1);
  }

  sortedIndices.push(0);
  steps.push({
    stepIndex: stepIndex++,
    title: {
      en: 'Sorting Complete',
      vi: 'Hoàn tất sắp xếp',
    },
    explanation: {
      en: 'All elements are now sorted in ascending order.',
      vi: 'Tất cả phần tử đã nằm đúng thứ tự tăng dần.',
    },
    items: arr.map((x) => ({ ...x })),
    comparingIndices: [],
    swappedIndices: [],
    sortedIndices: [...sortedIndices],
  });

  return steps;
}
