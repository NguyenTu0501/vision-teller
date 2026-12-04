import { LocalizedText } from '../../../core/types';

export type SqlColumn = 'id' | 'name' | 'age' | 'role' | 'city' | 'score';

export interface UserRow {
  id: number;
  name: string;
  age: number;
  role: string;
  city: string;
  score: number;
}

export const MOCK_USERS: UserRow[] = [
  { id: 1, name: 'An', age: 21, role: 'Student', city: 'Hanoi', score: 88 },
  { id: 2, name: 'Binh', age: 25, role: 'Engineer', city: 'HCMC', score: 92 },
  { id: 3, name: 'Chi', age: 19, role: 'Student', city: 'Danang', score: 74 },
  { id: 4, name: 'Dung', age: 28, role: 'Designer', city: 'Hanoi', score: 85 },
  { id: 5, name: 'Linh', age: 23, role: 'Engineer', city: 'Hanoi', score: 95 },
  { id: 6, name: 'Minh', age: 20, role: 'Intern', city: 'HCMC', score: 68 },
];

export const ALL_COLUMNS: SqlColumn[] = ['id', 'name', 'age', 'role', 'city', 'score'];

export type DmlRowStatus =
  | 'idle'
  | 'scanning'
  | 'matched'
  | 'rejected'
  | 'inserted'
  | 'updated'
  | 'deleted';

export interface WhereCondition {
  col: SqlColumn;
  op: '=' | '!=' | '<>' | '>' | '<' | '>=' | '<=';
  rawVal: string;
}

export interface ParsedWhere {
  conditions: WhereCondition[];
  combinator: 'AND' | 'OR';
}

export function parseWhereClause(rawWhere?: string): {
  parsed?: ParsedWhere;
  error?: LocalizedText;
} {
  if (!rawWhere || !rawWhere.trim()) {
    return { parsed: { conditions: [], combinator: 'AND' } };
  }

  const hasOr = /\s+OR\s+/i.test(rawWhere);
  const hasAnd = /\s+AND\s+/i.test(rawWhere);
  if (hasOr && hasAnd) {
    return {
      error: {
        en: 'Please use either AND or OR in WHERE (not mixed).',
        vi: 'Vui lòng chỉ dùng AND hoặc OR trong WHERE (không trộn lẫn).',
      },
    };
  }

  const combinator: 'AND' | 'OR' = hasOr ? 'OR' : 'AND';
  const parts = rawWhere.split(hasOr ? /\s+OR\s+/i : /\s+AND\s+/i);
  const conditions: WhereCondition[] = [];

  for (const part of parts) {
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
    const op = m[2] as WhereCondition['op'];
    const rawVal = m[3].trim().replace(/^['"]|['"]$/g, '');
    conditions.push({ col, op, rawVal });
  }

  return { parsed: { conditions, combinator } };
}

function evalCond(row: UserRow, cond: WhereCondition): boolean {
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

export function evaluateWhere(row: UserRow, where: ParsedWhere): boolean {
  if (where.conditions.length === 0) return true;
  if (where.combinator === 'OR') {
    return where.conditions.some((c) => evalCond(row, c));
  }
  return where.conditions.every((c) => evalCond(row, c));
}

export function cloneUsers(rows: UserRow[] = MOCK_USERS): UserRow[] {
  return rows.map((r) => ({ ...r }));
}
