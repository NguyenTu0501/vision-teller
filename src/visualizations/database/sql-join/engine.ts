import {
  DepartmentRow,
  EmployeeRow,
  JoinedRow,
  JoinRowStatus,
  JoinType,
  SqlJoinParams,
  SqlJoinStep,
} from './types';

export const EMPLOYEES: EmployeeRow[] = [
  { emp_id: 1, name: 'An', dept_id: 10, salary: 1800 },
  { emp_id: 2, name: 'Binh', dept_id: 20, salary: 2400 },
  { emp_id: 3, name: 'Chi', dept_id: 10, salary: 1500 },
  { emp_id: 4, name: 'Dung', dept_id: null, salary: 2100 },
];

export const DEPARTMENTS: DepartmentRow[] = [
  { dept_id: 10, dept_name: 'Engineering', floor: 3 },
  { dept_id: 20, dept_name: 'Design', floor: 2 },
  { dept_id: 30, dept_name: 'Marketing', floor: 5 },
];

interface ExtraCondition {
  alias: 'e' | 'd';
  field: string;
  op: '=' | '!=' | '>' | '<' | '>=' | '<=';
  rawVal: string;
}

function parseExtraCondition(cond: string): {
  parsed?: ExtraCondition | null;
  error?: { en: string; vi: string };
} {
  const trimmed = cond.trim();
  if (!trimmed) return { parsed: null };

  const m = trimmed.match(/^(e|d)\.(\w+)\s*(=|!=|>=|<=|>|<)\s*(.+)$/i);
  if (!m) {
    return {
      error: {
        en: 'Invalid condition. Example: e.salary >= 1800 or d.floor = 3',
        vi: 'Điều kiện không hợp lệ. Ví dụ: e.salary >= 1800 hoặc d.floor = 3',
      },
    };
  }
  const alias = m[1].toLowerCase() as 'e' | 'd';
  const field = m[2].toLowerCase();
  const op = m[3] as ExtraCondition['op'];
  const rawVal = m[4].trim().replace(/^['"]|['"]$/g, '');

  const validEmp = ['emp_id', 'name', 'dept_id', 'salary'];
  const validDept = ['dept_id', 'dept_name', 'floor'];
  if ((alias === 'e' && !validEmp.includes(field)) || (alias === 'd' && !validDept.includes(field))) {
    return {
      error: {
        en: `Unknown column ${alias}.${field}.`,
        vi: `Không tìm thấy cột ${alias}.${field}.`,
      },
    };
  }
  return { parsed: { alias, field, op, rawVal } };
}

function evalExtra(
  emp: EmployeeRow | null,
  dept: DepartmentRow | null,
  cond: ExtraCondition | null
): boolean {
  if (!cond) return true;
  const target = cond.alias === 'e' ? emp : dept;
  if (!target) return false;
  const val = (target as unknown as Record<string, string | number | null>)[cond.field];
  if (val === null || val === undefined) return false;

  if (typeof val === 'number') {
    const num = Number(cond.rawVal);
    if (Number.isNaN(num)) return false;
    switch (cond.op) {
      case '=':
        return val === num;
      case '!=':
        return val !== num;
      case '>':
        return val > num;
      case '<':
        return val < num;
      case '>=':
        return val >= num;
      case '<=':
        return val <= num;
    }
  }
  const left = String(val).toLowerCase();
  const right = cond.rawVal.toLowerCase();
  if (cond.op === '=') return left === right;
  if (cond.op === '!=') return left !== right;
  return false;
}

function buildSqlString(joinType: JoinType, condition: string): string {
  const joinKeyword = joinType === 'FULL' ? 'FULL OUTER JOIN' : `${joinType} JOIN`;
  const base = `SELECT e.emp_id, e.name, e.salary, d.dept_name, d.floor FROM employees e ${joinKeyword} departments d ON e.dept_id = d.dept_id`;
  return condition.trim() ? `${base} WHERE ${condition.trim()}` : base;
}

function makeJoinedRow(e: EmployeeRow | null, d: DepartmentRow | null): JoinedRow {
  return {
    emp_id: e?.emp_id ?? null,
    name: e?.name ?? null,
    dept_id: e?.dept_id ?? d?.dept_id ?? null,
    salary: e?.salary ?? null,
    dept_name: d?.dept_name ?? null,
    floor: d?.floor ?? null,
  };
}

export function generateSqlJoinSteps(params: SqlJoinParams): SqlJoinStep[] {
  const { joinType, condition } = params;
  const sqlQuery = buildSqlString(joinType, condition);
  const leftInit: Record<number, JoinRowStatus> = {};
  const rightInit: Record<number, JoinRowStatus> = {};
  for (const e of EMPLOYEES) leftInit[e.emp_id] = 'idle';
  for (const d of DEPARTMENTS) rightInit[d.dept_id] = 'idle';

  const condRes = parseExtraCondition(condition);
  if (condRes.error) {
    return [
      {
        stepIndex: 0,
        sqlQuery,
        title: { en: 'Condition Syntax Error', vi: 'Lỗi cú pháp điều kiện' },
        explanation: condRes.error,
        activeNode: 'matcher',
        completedNodes: [],
        errorNode: 'matcher',
        leftStatuses: leftInit,
        rightStatuses: rightInit,
        resultRows: [],
        statusBadge: { text: 'SYNTAX ERROR', color: '#ef4444' },
      },
    ];
  }

  const extra = condRes.parsed ?? null;
  const steps: SqlJoinStep[] = [];
  let stepIndex = 0;

  const push = (patch: Omit<SqlJoinStep, 'stepIndex' | 'sqlQuery'>) => {
    steps.push({ stepIndex: stepIndex++, sqlQuery, ...patch });
  };

  push({
    title: {
      en: `1. Initialize ${joinType} JOIN`,
      vi: `1. Khởi tạo ${joinType} JOIN`,
    },
    explanation: {
      en: `Match employees (e) with departments (d) on e.dept_id = d.dept_id${extra ? ` and filter by ${condition.trim()}` : ''}.`,
      vi: `Ghép bảng employees (e) với departments (d) theo điều kiện e.dept_id = d.dept_id${extra ? ` và lọc thêm ${condition.trim()}` : ''}.`,
    },
    activeNode: 'matcher',
    completedNodes: [],
    activeEdgeId: 'left-to-match',
    packetLabel: `${joinType} JOIN`,
    packetVariant: 'request',
    leftStatuses: { ...leftInit },
    rightStatuses: { ...rightInit },
    resultRows: [],
    statusBadge: { text: `${joinType} JOIN`, color: '#38bdf8' },
  });

  const leftStatuses = { ...leftInit };
  const rightStatuses = { ...rightInit };
  const results: JoinedRow[] = [];

  if (joinType === 'RIGHT') {
    for (const d of DEPARTMENTS) {
      const matchingEmps = EMPLOYEES.filter(
        (e) => e.dept_id === d.dept_id && evalExtra(e, d, extra)
      );

      if (matchingEmps.length > 0) {
        for (const e of matchingEmps) {
          results.push(makeJoinedRow(e, d));
          leftStatuses[e.emp_id] = 'matched';
          rightStatuses[d.dept_id] = 'matched';
          push({
            title: {
              en: `Match Dept ${d.dept_name} ↔ Emp ${e.name}`,
              vi: `Khớp Phòng ${d.dept_name} ↔ NV ${e.name}`,
            },
            explanation: {
              en: `d.dept_id (${d.dept_id}) = e.dept_id (${e.dept_id})${extra ? ' & condition passed' : ''} → emit joined row.`,
              vi: `d.dept_id (${d.dept_id}) = e.dept_id (${e.dept_id})${extra ? ' & thỏa điều kiện lọc' : ''} → thêm dòng ghép vào kết quả.`,
            },
            activeNode: 'matcher',
            completedNodes: ['left-table', 'right-table'],
            activeEdgeId: 'match-to-result',
            packetLabel: `${e.name} + ${d.dept_name}`,
            packetVariant: 'response',
            leftStatuses: { ...leftStatuses, [e.emp_id]: 'scanning' },
            rightStatuses: { ...rightStatuses, [d.dept_id]: 'scanning' },
            resultRows: [...results],
            statusBadge: { text: 'MATCH ✓', color: '#10b981' },
          });
        }
      } else {
        results.push(makeJoinedRow(null, d));
        rightStatuses[d.dept_id] = 'null-padded';
        push({
          title: {
            en: `RIGHT JOIN: Keep Unmatched Dept ${d.dept_name} (NULL Left)`,
            vi: `RIGHT JOIN: Giữ Phòng ${d.dept_name} (bên trái NULL)`,
          },
          explanation: {
            en: `No employee matched ${d.dept_name}. RIGHT JOIN keeps the right row and pads employee columns with NULL.`,
            vi: `Không có nhân viên nào khớp với ${d.dept_name}. RIGHT JOIN vẫn giữ dòng bên phải và điền NULL cho các cột nhân viên.`,
          },
          activeNode: 'result',
          completedNodes: ['right-table', 'matcher'],
          activeEdgeId: 'match-to-result',
          packetLabel: `NULL + ${d.dept_name}`,
          packetVariant: 'handshake',
          leftStatuses: { ...leftStatuses },
          rightStatuses: { ...rightStatuses },
          resultRows: [...results],
          statusBadge: { text: 'NULL PADDED', color: '#f59e0b' },
        });
      }
    }
  } else {
    // INNER, LEFT, FULL
    const matchedDeptIds = new Set<number>();

    for (const e of EMPLOYEES) {
      const matchedDept = DEPARTMENTS.find(
        (d) => e.dept_id === d.dept_id && evalExtra(e, d, extra)
      );

      if (matchedDept) {
        matchedDeptIds.add(matchedDept.dept_id);
        results.push(makeJoinedRow(e, matchedDept));
        leftStatuses[e.emp_id] = 'matched';
        rightStatuses[matchedDept.dept_id] = 'matched';

        push({
          title: {
            en: `Match Emp ${e.name} ↔ Dept ${matchedDept.dept_name}`,
            vi: `Khớp NV ${e.name} ↔ Phòng ${matchedDept.dept_name}`,
          },
          explanation: {
            en: `e.dept_id (${e.dept_id}) = d.dept_id (${matchedDept.dept_id})${extra ? ' & condition passed' : ''} → emit joined row.`,
            vi: `e.dept_id (${e.dept_id}) = d.dept_id (${matchedDept.dept_id})${extra ? ' & thỏa điều kiện lọc' : ''} → thêm vào kết quả.`,
          },
          activeNode: 'matcher',
          completedNodes: ['left-table', 'right-table'],
          activeEdgeId: 'match-to-result',
          packetLabel: `${e.name} + ${matchedDept.dept_name}`,
          packetVariant: 'response',
          leftStatuses: { ...leftStatuses, [e.emp_id]: 'scanning' },
          rightStatuses: { ...rightStatuses, [matchedDept.dept_id]: 'scanning' },
          resultRows: [...results],
          statusBadge: { text: 'MATCH ✓', color: '#10b981' },
        });
      } else if (joinType === 'INNER') {
        leftStatuses[e.emp_id] = 'unmatched';
        push({
          title: {
            en: `INNER JOIN: Drop Unmatched Emp ${e.name}`,
            vi: `INNER JOIN: Loại bỏ NV ${e.name} (không khớp)`,
          },
          explanation: {
            en: `Emp ${e.name} (dept_id=${e.dept_id ?? 'NULL'}) failed the join/filter condition, so INNER JOIN excludes this row.`,
            vi: `NV ${e.name} (dept_id=${e.dept_id ?? 'NULL'}) không khớp điều kiện nối/lọc nên INNER JOIN loại bỏ dòng này.`,
          },
          activeNode: 'matcher',
          completedNodes: ['left-table'],
          activeEdgeId: 'left-to-match',
          packetLabel: `Skip ${e.name}`,
          packetVariant: 'error',
          leftStatuses: { ...leftStatuses },
          rightStatuses: { ...rightStatuses },
          resultRows: [...results],
          statusBadge: { text: 'EXCLUDED', color: '#ef4444' },
        });
      } else {
        // LEFT or FULL
        results.push(makeJoinedRow(e, null));
        leftStatuses[e.emp_id] = 'null-padded';
        push({
          title: {
            en: `${joinType} JOIN: Keep Emp ${e.name} (NULL Right)`,
            vi: `${joinType} JOIN: Giữ NV ${e.name} (bên phải NULL)`,
          },
          explanation: {
            en: `No department matched ${e.name}. ${joinType} JOIN preserves the left row and pads department columns with NULL.`,
            vi: `Không có phòng ban khớp với ${e.name}. ${joinType} JOIN vẫn giữ dòng bên trái và điền NULL cho cột phòng ban.`,
          },
          activeNode: 'result',
          completedNodes: ['left-table', 'matcher'],
          activeEdgeId: 'match-to-result',
          packetLabel: `${e.name} + NULL`,
          packetVariant: 'handshake',
          leftStatuses: { ...leftStatuses },
          rightStatuses: { ...rightStatuses },
          resultRows: [...results],
          statusBadge: { text: 'NULL PADDED', color: '#f59e0b' },
        });
      }
    }

    if (joinType === 'FULL') {
      for (const d of DEPARTMENTS) {
        if (!matchedDeptIds.has(d.dept_id)) {
          results.push(makeJoinedRow(null, d));
          rightStatuses[d.dept_id] = 'null-padded';
          push({
            title: {
              en: `FULL JOIN: Keep Unmatched Dept ${d.dept_name} (NULL Left)`,
              vi: `FULL JOIN: Giữ Phòng ${d.dept_name} (bên trái NULL)`,
            },
            explanation: {
              en: `Department ${d.dept_name} had no matching employees. FULL JOIN keeps it with NULL employee columns.`,
              vi: `Phòng ${d.dept_name} không có nhân viên nào khớp. FULL JOIN giữ lại dòng này với các cột nhân viên là NULL.`,
            },
            activeNode: 'result',
            completedNodes: ['right-table', 'matcher'],
            activeEdgeId: 'right-to-match',
            packetLabel: `NULL + ${d.dept_name}`,
            packetVariant: 'handshake',
            leftStatuses: { ...leftStatuses },
            rightStatuses: { ...rightStatuses },
            resultRows: [...results],
            statusBadge: { text: 'NULL PADDED', color: '#f59e0b' },
          });
        }
      }
    }
  }

  push({
    title: {
      en: `${joinType} JOIN Complete (${results.length} Row(s))`,
      vi: `Hoàn tất ${joinType} JOIN (${results.length} dòng)`,
    },
    explanation: {
      en: `Returned ${results.length} joined row(s).`,
      vi: `Đã trả về ${results.length} dòng kết quả.`,
    },
    activeNode: 'result',
    completedNodes: ['left-table', 'right-table', 'matcher', 'result'],
    leftStatuses,
    rightStatuses,
    resultRows: results,
    statusBadge: { text: `${results.length} ROWS`, color: '#10b981' },
  });

  return steps;
}
