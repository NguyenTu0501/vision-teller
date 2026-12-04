import {
  AggFunc,
  GroupBucket,
  GroupByCol,
  OrderRow,
  OrderRowStatus,
  SqlAggregateParams,
  SqlAggregateStep,
} from './types';

export const ORDERS: OrderRow[] = [
  { id: 1, customer: 'An', category: 'Electronics', city: 'Hanoi', amount: 220, status: 'paid' },
  { id: 2, customer: 'Binh', category: 'Books', city: 'HCMC', amount: 45, status: 'paid' },
  { id: 3, customer: 'Chi', category: 'Electronics', city: 'Danang', amount: 300, status: 'cancelled' },
  { id: 4, customer: 'Dung', category: 'Clothing', city: 'Hanoi', amount: 90, status: 'paid' },
  { id: 5, customer: 'Linh', category: 'Electronics', city: 'Hanoi', amount: 180, status: 'paid' },
  { id: 6, customer: 'Minh', category: 'Books', city: 'Hanoi', amount: 55, status: 'paid' },
  { id: 7, customer: 'Nga', category: 'Clothing', city: 'HCMC', amount: 140, status: 'paid' },
];

interface SimpleCond {
  field: string;
  op: '=' | '!=' | '>' | '<' | '>=' | '<=';
  rawVal: string;
}

function parseWhere(raw: string): { cond?: SimpleCond | null; error?: { en: string; vi: string } } {
  const trimmed = raw.trim();
  if (!trimmed) return { cond: null };
  const m = trimmed.match(/^(\w+)\s*(=|!=|>=|<=|>|<)\s*(.+)$/);
  if (!m) {
    return {
      error: {
        en: 'Invalid WHERE condition. Example: status = \'paid\' or amount >= 80',
        vi: 'Điều kiện WHERE không hợp lệ. Ví dụ: status = \'paid\' hoặc amount >= 80',
      },
    };
  }
  const field = m[1].toLowerCase();
  if (!['id', 'customer', 'category', 'city', 'amount', 'status'].includes(field)) {
    return {
      error: {
        en: `Unknown column "${field}" in WHERE.`,
        vi: `Không tìm thấy cột "${field}" trong WHERE.`,
      },
    };
  }
  return {
    cond: {
      field,
      op: m[2] as SimpleCond['op'],
      rawVal: m[3].trim().replace(/^['"]|['"]$/g, ''),
    },
  };
}

function parseHaving(raw: string): {
  op?: SimpleCond['op'];
  threshold?: number;
  error?: { en: string; vi: string };
} {
  const trimmed = raw.trim();
  if (!trimmed) return {};
  const m = trimmed.match(/^(?:COUNT\(\*\)|SUM\(amount\)|AVG\(amount\)|MAX\(amount\)|MIN\(amount\)|agg|val)?\s*(=|!=|>=|<=|>|<)\s*(-?\d+(?:\.\d+)?)$/i);
  if (!m) {
    return {
      error: {
        en: 'Invalid HAVING condition. Example: >= 2 or >= 200',
        vi: 'Điều kiện HAVING không hợp lệ. Ví dụ: >= 2 hoặc >= 200',
      },
    };
  }
  return { op: m[1] as SimpleCond['op'], threshold: Number(m[2]) };
}

function compareNum(a: number, op: SimpleCond['op'], b: number): boolean {
  switch (op) {
    case '=': return a === b;
    case '!=': return a !== b;
    case '>': return a > b;
    case '<': return a < b;
    case '>=': return a >= b;
    case '<=': return a <= b;
  }
}

function evalWhereRow(row: OrderRow, cond: SimpleCond | null): boolean {
  if (!cond) return true;
  const val = (row as unknown as Record<string, string | number>)[cond.field];
  if (typeof val === 'number') {
    const num = Number(cond.rawVal);
    if (Number.isNaN(num)) return false;
    return compareNum(val, cond.op, num);
  }
  const l = String(val).toLowerCase();
  const r = cond.rawVal.toLowerCase();
  if (cond.op === '=') return l === r;
  if (cond.op === '!=') return l !== r;
  return false;
}

function computeAgg(func: AggFunc, rows: OrderRow[]): number {
  if (func === 'COUNT') return rows.length;
  const amounts = rows.map((r) => r.amount);
  if (func === 'SUM') return amounts.reduce((a, b) => a + b, 0);
  if (func === 'AVG') return Math.round((amounts.reduce((a, b) => a + b, 0) / amounts.length) * 10) / 10;
  if (func === 'MAX') return Math.max(...amounts);
  return Math.min(...amounts);
}

function formatAggExpr(func: AggFunc): string {
  return func === 'COUNT' ? 'COUNT(*)' : `${func}(amount)`;
}

function buildSql(params: SqlAggregateParams): string {
  const aggExpr = formatAggExpr(params.aggFunc);
  const parts = [`SELECT ${params.groupBy}, ${aggExpr} AS agg_val FROM orders`];
  if (params.whereClause.trim()) parts.push(`WHERE ${params.whereClause.trim()}`);
  parts.push(`GROUP BY ${params.groupBy}`);
  if (params.havingClause.trim()) {
    const h = params.havingClause.trim();
    const formatted = /^(COUNT|SUM|AVG|MAX|MIN)/i.test(h) ? h : `${aggExpr} ${h}`;
    parts.push(`HAVING ${formatted}`);
  }
  return parts.join(' ');
}

export function generateSqlAggregateSteps(params: SqlAggregateParams): SqlAggregateStep[] {
  const sqlQuery = buildSql(params);
  const initStatuses: Record<number, OrderRowStatus> = {};
  for (const r of ORDERS) initStatuses[r.id] = 'idle';

  const whereRes = parseWhere(params.whereClause);
  if (whereRes.error) {
    return [
      {
        stepIndex: 0,
        sqlQuery,
        title: { en: 'WHERE Syntax Error', vi: 'Lỗi cú pháp WHERE' },
        explanation: whereRes.error,
        activeNode: 'where',
        completedNodes: ['from'],
        errorNode: 'where',
        rowStatuses: initStatuses,
        groups: [],
        aggFunc: params.aggFunc,
        groupBy: params.groupBy,
        statusBadge: { text: 'WHERE ERROR', color: '#ef4444' },
      },
    ];
  }

  const havingRes = parseHaving(params.havingClause);
  if (havingRes.error) {
    return [
      {
        stepIndex: 0,
        sqlQuery,
        title: { en: 'HAVING Syntax Error', vi: 'Lỗi cú pháp HAVING' },
        explanation: havingRes.error,
        activeNode: 'having',
        completedNodes: ['from', 'where', 'groupby', 'aggregate'],
        errorNode: 'having',
        rowStatuses: initStatuses,
        groups: [],
        aggFunc: params.aggFunc,
        groupBy: params.groupBy,
        statusBadge: { text: 'HAVING ERROR', color: '#ef4444' },
      },
    ];
  }

  const whereCond = whereRes.cond ?? null;
  const hasWhere = whereCond !== null;
  const hasHaving = havingRes.op !== undefined && havingRes.threshold !== undefined;
  const steps: SqlAggregateStep[] = [];
  let stepIndex = 0;

  const push = (patch: Omit<SqlAggregateStep, 'stepIndex' | 'sqlQuery' | 'aggFunc' | 'groupBy'>) => {
    steps.push({
      stepIndex: stepIndex++,
      sqlQuery,
      aggFunc: params.aggFunc,
      groupBy: params.groupBy,
      ...patch,
    });
  };

  // Step 1: FROM
  push({
    title: { en: '1. Load Source Table (FROM orders)', vi: '1. Đọc bảng dữ liệu nguồn (FROM orders)' },
    explanation: {
      en: `SQL execution always starts at FROM, loading all ${ORDERS.length} rows from "orders".`,
      vi: `Thứ tự thực thi SQL luôn bắt đầu từ FROM, nạp toàn bộ ${ORDERS.length} dòng từ bảng "orders".`,
    },
    activeNode: 'from',
    completedNodes: [],
    activeEdgeId: 'from-to-where',
    packetLabel: `${ORDERS.length} rows`,
    packetVariant: 'request',
    rowStatuses: { ...initStatuses },
    groups: [],
    statusBadge: { text: 'FROM orders', color: '#38bdf8' },
  });

  // Step 2: WHERE (row-level filter)
  const whereStatuses: Record<number, OrderRowStatus> = {};
  const survivingRows: OrderRow[] = [];
  for (const r of ORDERS) {
    const ok = evalWhereRow(r, whereCond);
    whereStatuses[r.id] = ok ? 'passed' : 'filtered-out';
    if (ok) survivingRows.push(r);
  }

  push({
    title: {
      en: hasWhere ? `2. WHERE Filter (${survivingRows.length}/${ORDERS.length} Rows Kept)` : '2. WHERE (No Filter — Keep All Rows)',
      vi: hasWhere ? `2. Lọc dòng WHERE (Giữ ${survivingRows.length}/${ORDERS.length} dòng)` : '2. WHERE (Không lọc — Giữ toàn bộ dòng)',
    },
    explanation: {
      en: hasWhere
        ? `WHERE filters individual rows BEFORE grouping: ${ORDERS.length - survivingRows.length} row(s) removed.`
        : 'No WHERE clause specified, so all rows proceed to GROUP BY.',
      vi: hasWhere
        ? `WHERE lọc từng dòng riêng lẻ TRƯỚC khi gom nhóm: loại ${ORDERS.length - survivingRows.length} dòng.`
        : 'Không có điều kiện WHERE nên tất cả các dòng đều đi tiếp vào bước GROUP BY.',
    },
    activeNode: 'where',
    completedNodes: ['from'],
    activeEdgeId: 'where-to-group',
    packetLabel: `${survivingRows.length} rows → GROUP`,
    packetVariant: 'handshake',
    rowStatuses: whereStatuses,
    groups: [],
    statusBadge: { text: hasWhere ? `KEPT ${survivingRows.length}` : 'ALL PASS', color: '#f59e0b' },
  });

  // Step 3: GROUP BY
  const bucketMap = new Map<string, OrderRow[]>();
  for (const r of survivingRows) {
    const k = String(r[params.groupBy as GroupByCol]);
    const list = bucketMap.get(k) ?? [];
    list.push(r);
    bucketMap.set(k, list);
  }

  const rawGroups: GroupBucket[] = Array.from(bucketMap.entries()).map(([key, rows]) => ({
    key,
    rows,
    aggValue: null,
    havingStatus: 'pending',
  }));

  push({
    title: {
      en: `3. GROUP BY ${params.groupBy} (${rawGroups.length} Groups)`,
      vi: `3. Gom nhóm GROUP BY ${params.groupBy} (${rawGroups.length} nhóm)`,
    },
    explanation: {
      en: `Rows with the same "${params.groupBy}" value are placed into ${rawGroups.length} separate group buckets.`,
      vi: `Các dòng có cùng giá trị "${params.groupBy}" được gom vào ${rawGroups.length} nhóm riêng biệt.`,
    },
    activeNode: 'groupby',
    completedNodes: ['from', 'where'],
    activeEdgeId: 'group-to-agg',
    packetLabel: `${rawGroups.length} groups`,
    packetVariant: 'request',
    rowStatuses: whereStatuses,
    groups: rawGroups,
    statusBadge: { text: `${rawGroups.length} GROUPS`, color: '#a78bfa' },
  });

  // Step 4: Aggregate Function
  const aggGroups: GroupBucket[] = rawGroups.map((g) => ({
    ...g,
    aggValue: computeAgg(params.aggFunc, g.rows),
    havingStatus: 'pending',
  }));

  push({
    title: {
      en: `4. Compute ${formatAggExpr(params.aggFunc)} per Group`,
      vi: `4. Tính hàm tổng hợp ${formatAggExpr(params.aggFunc)} cho từng nhóm`,
    },
    explanation: {
      en: `Each group collapses its rows into a single summary value using ${formatAggExpr(params.aggFunc)}.`,
      vi: `Mỗi nhóm được tính toán thành một giá trị tổng hợp duy nhất bằng ${formatAggExpr(params.aggFunc)}.`,
    },
    activeNode: 'aggregate',
    completedNodes: ['from', 'where', 'groupby'],
    activeEdgeId: 'agg-to-having',
    packetLabel: formatAggExpr(params.aggFunc),
    packetVariant: 'response',
    rowStatuses: whereStatuses,
    groups: aggGroups,
    statusBadge: { text: formatAggExpr(params.aggFunc), color: '#38bdf8' },
  });

  // Step 5: HAVING
  const finalGroups: GroupBucket[] = aggGroups.map((g) => {
    const pass =
      !hasHaving ||
      (g.aggValue !== null && compareNum(g.aggValue, havingRes.op!, havingRes.threshold!));
    return {
      ...g,
      havingStatus: pass ? 'passed' : 'rejected',
    };
  });

  const passedCount = finalGroups.filter((g) => g.havingStatus === 'passed').length;

  push({
    title: {
      en: hasHaving
        ? `5. HAVING Filter (${passedCount}/${finalGroups.length} Groups Returned)`
        : `5. Output Final ${passedCount} Group(s)`,
      vi: hasHaving
        ? `5. Lọc nhóm HAVING (Giữ ${passedCount}/${finalGroups.length} nhóm)`
        : `5. Trả về ${passedCount} nhóm kết quả`,
    },
    explanation: {
      en: hasHaving
        ? `HAVING evaluates the aggregated result AFTER GROUP BY: ${finalGroups.length - passedCount} group(s) rejected.`
        : 'No HAVING filter — all aggregated groups are returned in the final result.',
      vi: hasHaving
        ? `HAVING lọc trên kết quả tổng hợp SAU khi GROUP BY: loại ${finalGroups.length - passedCount} nhóm không đạt điều kiện.`
        : 'Không có HAVING — toàn bộ các nhóm đã tổng hợp được trả về kết quả cuối.',
    },
    activeNode: 'having',
    completedNodes: ['from', 'where', 'groupby', 'aggregate', 'having'],
    rowStatuses: whereStatuses,
    groups: finalGroups,
    statusBadge: { text: `${passedCount} RESULT GROUPS`, color: '#10b981' },
  });

  return steps;
}
