import { ArrayItem, InsertionSortParams, InsertionSortStep } from './types';

export function generateInsertionSortSteps(params: InsertionSortParams): InsertionSortStep[] {
  const arr: ArrayItem[] = params.numbers.map((value, idx) => ({
    id: `ins-${idx}-${value}`,
    value,
  }));

  const steps: InsertionSortStep[] = [];
  let stepIndex = 0;

  const sortedRange = (endInclusive: number): number[] =>
    Array.from({ length: endInclusive + 1 }, (_, k) => k);

  steps.push({
    stepIndex: stepIndex++,
    title: { en: 'Initial Array (Index 0 is Sorted)', vi: 'Mảng ban đầu (Phần tử 0 đã sắp xếp)' },
    explanation: {
      en: 'Insertion Sort treats the first element as a sorted prefix of length 1, then inserts each next element (key) into its proper place.',
      vi: 'Insertion Sort xem phần tử đầu tiên là đoạn đã sắp xếp, sau đó lần lượt lấy từng phần tử tiếp theo (key) chèn vào đúng vị trí.',
    },
    items: arr.map((x) => ({ ...x })),
    keyIndex: null,
    comparingIndex: null,
    shiftedIndices: [],
    sortedIndices: arr.length > 0 ? [0] : [],
  });

  for (let i = 1; i < arr.length; i++) {
    const keyItem = arr[i];

    steps.push({
      stepIndex: stepIndex++,
      title: {
        en: `Pick Key = ${keyItem.value} at Index ${i}`,
        vi: `Chọn Key = ${keyItem.value} tại vị trí ${i}`,
      },
      explanation: {
        en: `Select arr[${i}] = ${keyItem.value} as the key to insert into the sorted left portion.`,
        vi: `Chọn arr[${i}] = ${keyItem.value} làm key để chèn vào phần đã sắp xếp bên trái.`,
      },
      items: arr.map((x) => ({ ...x })),
      keyIndex: i,
      comparingIndex: null,
      shiftedIndices: [],
      sortedIndices: sortedRange(i - 1),
    });

    let j = i;
    while (j > 0) {
      const leftVal = arr[j - 1].value;
      const shouldShift = leftVal > arr[j].value;

      steps.push({
        stepIndex: stepIndex++,
        title: {
          en: `Compare Key (${arr[j].value}) with ${leftVal}`,
          vi: `So sánh Key (${arr[j].value}) với ${leftVal}`,
        },
        explanation: {
          en: shouldShift
            ? `${leftVal} > ${arr[j].value}, so shift ${leftVal} to the right and move key left.`
            : `${leftVal} <= ${arr[j].value}, key is already in its sorted position.`,
          vi: shouldShift
            ? `${leftVal} > ${arr[j].value}, dịch ${leftVal} sang phải để nhường chỗ cho key.`
            : `${leftVal} <= ${arr[j].value}, dừng lại vì key đã nằm đúng thứ tự.`,
        },
        items: arr.map((x) => ({ ...x })),
        keyIndex: j,
        comparingIndex: j - 1,
        shiftedIndices: [],
        sortedIndices: sortedRange(i - 1),
      });

      if (!shouldShift) break;

      const tmp = arr[j];
      arr[j] = arr[j - 1];
      arr[j - 1] = tmp;

      steps.push({
        stepIndex: stepIndex++,
        title: {
          en: `Shift ${arr[j].value} Right`,
          vi: `Dịch ${arr[j].value} sang phải`,
        },
        explanation: {
          en: `Moved ${arr[j].value} to index ${j} and key ${arr[j - 1].value} to index ${j - 1}.`,
          vi: `Đã dịch ${arr[j].value} sang vị trí ${j} và đưa key ${arr[j - 1].value} về vị trí ${j - 1}.`,
        },
        items: arr.map((x) => ({ ...x })),
        keyIndex: j - 1,
        comparingIndex: null,
        shiftedIndices: [j],
        sortedIndices: sortedRange(i),
      });

      j--;
    }

    steps.push({
      stepIndex: stepIndex++,
      title: {
        en: `Inserted Key ${keyItem.value} at Index ${j}`,
        vi: `Đã chèn Key ${keyItem.value} vào vị trí ${j}`,
      },
      explanation: {
        en: `Prefix 0..${i} is now sorted in ascending order.`,
        vi: `Đoạn từ 0..${i} hiện đã được sắp xếp tăng dần.`,
      },
      items: arr.map((x) => ({ ...x })),
      keyIndex: null,
      comparingIndex: null,
      shiftedIndices: [],
      sortedIndices: sortedRange(i),
    });
  }

  steps.push({
    stepIndex: stepIndex++,
    title: { en: 'Array Completely Sorted', vi: 'Mảng đã được sắp xếp hoàn tất' },
    explanation: {
      en: 'All elements have been inserted into their final positions. Best case: O(n), Average/Worst: O(n²).',
      vi: 'Tất cả phần tử đã được chèn đúng vị trí. Trường hợp tốt nhất: O(n), Trung bình/Xấu nhất: O(n²).',
    },
    items: arr.map((x) => ({ ...x })),
    keyIndex: null,
    comparingIndex: null,
    shiftedIndices: [],
    sortedIndices: arr.map((_, idx) => idx),
  });

  return steps;
}
