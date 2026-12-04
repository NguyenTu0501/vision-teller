import { SqlColumn, SqlSelectParams, SqlSelectStep, RowStatus, UserRow } from './types';

export const MOCK_USERS: UserRow[] = [
  { id: 1, name: 'An', age: 21, role: 'Student', city: 'Hanoi', score: 88 },
  { id: 2, name: 'Binh', age: 25, role: 'Engineer', city: 'HCMC', score: 92 },
  { id: 3, name: 'Chi', age: 19, role: 'Student', city: 'Danang', score: 74 },
  { id: 4, name: 'Dung', age: 28, role: 'Designer', city: 'Hanoi', score: 85 },
  { id: 5, name: 'Linh', age: 23, role: 'Engineer', city: 'Hanoi', score: 95 },
  { id: 6, name: 'Minh', age: 20, role: 'Intern', city: 'HCMC', score: 68 },
];

export const ALL_COLUMNS: SqlColumn[] = ['id', 'name', 'age', 'role', 'city', 'score'];

interface Condition {
  col: SqlColumn;
  op: '=' | '!=' | '<>' | '>' | '<' | '>=' | '<=';
  rawVal: string;
}

interface ParsedQuery {
  columns: SqlColumn[];
  conditions: Condition[];
  combinator: 'AND' | 'OR';
}

function parseSqlQuery(sql: string): { parsed?: ParsedQuery; error?: { en: string; vi: string } } {
  const cleaned = sql.trim().replace(/;+$/, '').replace(/\s+/g, ' ');
  const match = cleaned.match(/^SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+))?$/i);

  if (!match) {
    return {
      error: {
        en: 'Invalid SQL syntax. Use: SELECT <cols|*> FROM users [WHERE condition]',
        vi: 'Sai cú pháp SQL. Hãy dùng: SELECT <cột|*> FROM users [WHERE điều_kiện]',
      },
    };
  }

  const [, rawCols, tableName, rawWhere] = match;
  if (tableName.toLowerCase() !== 'users') {
    return {
      error: {
        en: `Unknown table "${tableName}". Only table "users" exists in this sandbox.`,
        vi: `Không tìm thấy bảng "${tableName}". Trong mô phỏng này chỉ có bảng "users".`,
      },
    };
  }

  let columns: SqlColumn[];
  if (rawCols.trim() === '*') {
    columns = [...ALL_COLUMNS];
  } else {
    const parts = rawCols.split(',').map((c) => c.trim().toLowerCase());
    const invalid = parts.filter((c) => !ALL_COLUMNS.includes(c as SqlColumn));
    if (invalid.length > 0 || parts.length === 0) {
      return {
        error: {
          en: `Unknown column(s): ${invalid.join(', ')}. Available: ${ALL_COLUMNS.join(', ')}.`,
          vi: `Không tìm thấy cột: ${invalid.join(', ')}. Các cột hợp lệ: ${ALL_COLUMNS.join(', ')}.`,
        },
      };
    }
    columns = parts as SqlColumn[];
  }

  const conditions: Condition[] = [];
  let combinator: 'AND' | 'OR' = 'AND';

  if (rawWhere) {
    const hasOr = /\s+OR\s+/i.test(rawWhere);
    const hasAnd = /\s+AND\s+/i.test(rawWhere);
    if (hasOr && hasAnd) {
      return {
        error: {
          en: 'Please use either AND or OR in WHERE (not mixed) for this visualizer.',
          vi: 'Vui lòng chỉ dùng AND hoặc OR trong WHERE (không trộn lẫn) ở bản mô phỏng này.',
        },
      };
    }
    combinator = hasOr ? 'OR' : 'AND';
    const condParts = rawWhere.split(hasOr ? /\s+OR\s+/i : /\s+AND\s+/i);

    for (const part of condParts) {
      const m = part.trim().match(/^(\w+)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)$/);
      if (!m) {
        return {
          error: {
            en: `Invalid WHERE condition: "${part.trim()}". Example: age >= 22`,
            vi: `Điều kiện WHERE không hợp lệ: "${part.trim()}". Ví dụ: age >= 22`,
          },
        };
      }
      const col = m[1].toLowerCase() as SqlColumn;
      if (!ALL_COLUMNS.includes(col)) {
        return {
          error: {
            en: `Unknown column "${m[1]}" in WHERE clause.`,
            vi: `Không tìm thấy cột "${m[1]}" trong mệnh đề WHERE.`,
          },
        };
      }
      const op = m[2] as Condition['op'];
      const rawVal = m[3].trim().replace(/^['"]|['"]$/g, '');
      conditions.push({ col, op, rawVal });
    }
  }

  return { parsed: { columns, conditions, combinator } };
}

function evaluateCondition(row: UserRow, cond: Condition): boolean {
  const cell = row[cond.col];
  if (typeof cell === 'number') {
    const num = Number(cond.rawVal);
    if (Number.isNaN(num)) return false;
    switch (cond.op) {
      case '=':
        return cell === num;
      case '!=':
      case '<>':
        return cell !== num;
      case '>':
        return cell > num;
      case '<':
        return cell < num;
      case '>=':
        return cell >= num;
      case '<=':
        return cell <= num;
    }
  }
  const left = String(cell).toLowerCase();
  const right = cond.rawVal.toLowerCase();
  if (cond.op === '=') return left === right;
  if (cond.op === '!=' || cond.op === '<>') return left !== right;
  return false;
}

function evaluateWhere(row: UserRow, parsed: ParsedQuery): boolean {
  if (parsed.conditions.length === 0) return true;
  if (parsed.combinator === 'OR') {
    return parsed.conditions.some((c) => evaluateCondition(row, c));
  }
  return parsed.conditions.every((c) => evaluateCondition(row, c));
}

function projectRow(row: UserRow, cols: SqlColumn[]): Partial<UserRow> {
  const out: Partial<UserRow> = {};
  for (const col of cols) {
    out[col] = row[col] as never;
  }
  return out;
}

export function generateSqlSelectSteps(params: SqlSelectParams): SqlSelectStep[] {
  const { parsed, error } = parseSqlQuery(params.query);
  const baseStatuses: Record<number, RowStatus> = {};
  for (const row of MOCK_USERS) baseStatuses[row.id] = 'idle';

  if (error || !parsed) {
    return [
      {
        stepIndex: 0,
        query: params.query,
        title: { en: 'SQL Syntax / Schema Error', vi: 'Lỗi cú pháp / tên cột SQL' },
        explanation: error ?? { en: 'Invalid SQL query.', vi: 'Câu lệnh SQL không hợp lệ.' },
        activeNode: 'parser',
        completedNodes: [],
        errorNode: 'parser',
        selectedColumns: ALL_COLUMNS,
        rowStatuses: baseStatuses,
        matchedRows: [],
        statusBadge: { text: 'SYNTAX ERROR', color: '#ef4444' },
      },
    ];
  }

  const steps: SqlSelectStep[] = [];
  let stepIndex = 0;

  steps.push({
    stepIndex: stepIndex++,
    query: params.query,
    title: { en: '1. Parse SQL Query', vi: '1. Phân tích câu lệnh SQL' },
    explanation: {
      en: `The SQL Parser reads table "users", ${parsed.conditions.length > 0 ? `extracts ${parsed.conditions.length} WHERE condition(s)` : 'notes there is no WHERE filter'}, and prepares to project [${parsed.columns.join(', ')}].`,
      vi: `Bộ phân tích SQL xác định bảng "users", ${parsed.conditions.length > 0 ? `tách ${parsed.conditions.length} điều kiện WHERE` : 'nhận thấy không có điều kiện WHERE'}, và chuẩn bị lấy các cột [${parsed.columns.join(', ')}].`,
    },
    activeNode: 'parser',
    completedNodes: [],
    activeEdgeId: 'parse-to-table',
    packetLabel: 'Execution Plan',
    packetVariant: 'request',
    selectedColumns: parsed.columns,
    rowStatuses: { ...baseStatuses },
    matchedRows: [],
    statusBadge: { text: 'PARSED', color: '#38bdf8' },
  });

  const runningStatuses: Record<number, RowStatus> = { ...baseStatuses };
  const matchedFullRows: UserRow[] = [];

  for (const row of MOCK_USERS) {
    const passes = evaluateWhere(row, parsed);
    const scanningStatuses: Record<number, RowStatus> = {
      ...runningStatuses,
      [row.id]: 'scanning',
    };

    steps.push({
      stepIndex: stepIndex++,
      query: params.query,
      title: {
        en: `Scan Row id=${row.id} (${row.name})`,
        vi: `Quét dòng id=${row.id} (${row.name})`,
      },
      explanation: {
        en:
          parsed.conditions.length === 0
            ? `No WHERE clause — row id=${row.id} (${row.name}) passes automatically.`
            : passes
              ? `Row id=${row.id} (${row.name}, age=${row.age}, role=${row.role}, city=${row.city}, score=${row.score}) satisfies WHERE → MATCH.`
              : `Row id=${row.id} (${row.name}, age=${row.age}, role=${row.role}, city=${row.city}, score=${row.score}) fails WHERE → SKIP.`,
        vi:
          parsed.conditions.length === 0
            ? `Không có WHERE — dòng id=${row.id} (${row.name}) được chọn trực tiếp.`
            : passes
              ? `Dòng id=${row.id} (${row.name}, age=${row.age}, role=${row.role}, city=${row.city}, score=${row.score}) thỏa mãn WHERE → CHỌN.`
              : `Dòng id=${row.id} (${row.name}, age=${row.age}, role=${row.role}, city=${row.city}, score=${row.score}) không thỏa mãn WHERE → BỎ QUA.`,
      },
      activeNode: parsed.conditions.length > 0 ? 'filter' : 'table',
      completedNodes: ['parser', 'table'],
      activeEdgeId: 'table-to-filter',
      packetLabel: `Row #${row.id}: ${passes ? 'MATCH' : 'SKIP'}`,
      packetVariant: passes ? 'response' : 'error',
      selectedColumns: parsed.columns,
      rowStatuses: scanningStatuses,
      matchedRows: matchedFullRows.map((r) => projectRow(r, parsed.columns)),
      statusBadge: {
        text: passes ? 'ROW MATCH' : 'ROW SKIPPED',
        color: passes ? '#10b981' : '#f59e0b',
      },
    });

    runningStatuses[row.id] = passes ? 'matched' : 'rejected';
    if (passes) {
      matchedFullRows.push(row);
    }
  }

  const projected = matchedFullRows.map((r) => projectRow(r, parsed.columns));

  steps.push({
    stepIndex: stepIndex++,
    query: params.query,
    title: {
      en: `SELECT Projection (${parsed.columns.join(', ')})`,
      vi: `Chiếu cột SELECT (${parsed.columns.join(', ')})`,
    },
    explanation: {
      en: `From the ${matchedFullRows.length} matched row(s), extract only the requested column(s): ${parsed.columns.join(', ')}.`,
      vi: `Từ ${matchedFullRows.length} dòng thỏa mãn, chỉ giữ lại các cột được yêu cầu: ${parsed.columns.join(', ')}.`,
    },
    activeNode: 'project',
    completedNodes: ['parser', 'table', 'filter'],
    activeEdgeId: 'filter-to-project',
    packetLabel: `${matchedFullRows.length} rows → ${parsed.columns.length} cols`,
    packetVariant: 'request',
    selectedColumns: parsed.columns,
    rowStatuses: { ...runningStatuses },
    matchedRows: projected,
    statusBadge: { text: 'PROJECTING', color: '#a78bfa' },
  });

  steps.push({
    stepIndex: stepIndex++,
    query: params.query,
    title: {
      en: `Return Result Set (${projected.length} row${projected.length === 1 ? '' : 's'})`,
      vi: `Trả về kết quả (${projected.length} dòng)`,
    },
    explanation: {
      en: `Query execution complete! Returned ${projected.length} row(s) with ${parsed.columns.length} column(s).`,
      vi: `Truy vấn hoàn tất! Trả về ${projected.length} dòng với ${parsed.columns.length} cột.`,
    },
    activeNode: 'result',
    completedNodes: ['parser', 'table', 'filter', 'project', 'result'],
    activeEdgeId: 'project-to-result',
    packetLabel: `${projected.length} rows returned`,
    packetVariant: 'response',
    selectedColumns: parsed.columns,
    rowStatuses: { ...runningStatuses },
    matchedRows: projected,
    statusBadge: { text: `${projected.length} ROWS`, color: '#10b981' },
  });

  return steps;
}
