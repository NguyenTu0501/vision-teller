import {
  ALL_COLUMNS,
  cloneUsers,
  DmlRowStatus,
  MOCK_USERS,
  SqlColumn,
  UserRow,
} from '../shared/sqlCommon';
import { SqlInsertParams, SqlInsertStep } from './types';

function parseInsertQuery(sql: string): {
  newRow?: UserRow;
  error?: { en: string; vi: string };
  isConstraintError?: boolean;
} {
  const cleaned = sql.trim().replace(/;+$/, '').replace(/\s+/g, ' ');
  const match = cleaned.match(
    /^INSERT\s+INTO\s+(\w+)(?:\s*\(([^)]+)\))?\s+VALUES\s*\(([^)]+)\)$/i
  );

  if (!match) {
    return {
      error: {
        en: "Invalid INSERT syntax. Use: INSERT INTO users (name, age, role, city, score) VALUES ('Hoa', 22, 'Engineer', 'Hanoi', 91)",
        vi: "Sai cú pháp INSERT. Hãy dùng: INSERT INTO users (name, age, role, city, score) VALUES ('Hoa', 22, 'Engineer', 'Hanoi', 91)",
      },
    };
  }

  const [, tableName, rawCols, rawVals] = match;
  if (tableName.toLowerCase() !== 'users') {
    return {
      error: {
        en: `Unknown table "${tableName}". Only "users" exists.`,
        vi: `Không tìm thấy bảng "${tableName}". Chỉ có bảng "users".`,
      },
    };
  }

  const cols: SqlColumn[] = rawCols
    ? (rawCols.split(',').map((c) => c.trim().toLowerCase()) as SqlColumn[])
    : [...ALL_COLUMNS];

  const invalidCols = cols.filter((c) => !ALL_COLUMNS.includes(c));
  if (invalidCols.length > 0) {
    return {
      error: {
        en: `Unknown column(s): ${invalidCols.join(', ')}.`,
        vi: `Không tìm thấy cột: ${invalidCols.join(', ')}.`,
      },
    };
  }

  const vals = rawVals.split(',').map((v) => v.trim().replace(/^['"]|['"]$/g, ''));
  if (vals.length !== cols.length) {
    return {
      error: {
        en: `Column count (${cols.length}) does not match value count (${vals.length}).`,
        vi: `Số lượng cột (${cols.length}) không khớp số lượng giá trị (${vals.length}).`,
      },
    };
  }

  const nextId = Math.max(...MOCK_USERS.map((u) => u.id)) + 1;
  const row: UserRow = {
    id: nextId,
    name: 'NewUser',
    age: 20,
    role: 'Member',
    city: 'Hanoi',
    score: 80,
  };

  for (let idx = 0; idx < cols.length; idx++) {
    const col = cols[idx];
    const val = vals[idx];
    if (col === 'id' || col === 'age' || col === 'score') {
      const num = Number(val);
      if (Number.isNaN(num)) {
        return {
          isConstraintError: true,
          error: {
            en: `Type error: "${col}" must be a number, got "${val}".`,
            vi: `Lỗi kiểu dữ liệu: "${col}" phải là số, nhận được "${val}".`,
          },
        };
      }
      row[col] = num;
    } else {
      row[col] = val;
    }
  }

  if (MOCK_USERS.some((u) => u.id === row.id)) {
    return {
      isConstraintError: true,
      error: {
        en: `Primary key constraint failed: id=${row.id} already exists!`,
        vi: `Vi phạm khóa chính (Primary Key): id=${row.id} đã tồn tại!`,
      },
    };
  }

  return { newRow: row };
}

export function generateSqlInsertSteps(params: SqlInsertParams): SqlInsertStep[] {
  const initialRows = cloneUsers();
  const baseStatuses: Record<number, DmlRowStatus> = {};
  for (const r of initialRows) baseStatuses[r.id] = 'idle';

  const { newRow, error, isConstraintError } = parseInsertQuery(params.query);

  if (error || !newRow) {
    return [
      {
        stepIndex: 0,
        query: params.query,
        title: {
          en: isConstraintError ? 'Constraint / Type Error' : 'SQL Syntax Error',
          vi: isConstraintError ? 'Lỗi ràng buộc / Kiểu dữ liệu' : 'Lỗi cú pháp SQL',
        },
        explanation: error ?? { en: 'Invalid INSERT query.', vi: 'Câu lệnh INSERT không hợp lệ.' },
        activeNode: isConstraintError ? 'validator' : 'parser',
        completedNodes: isConstraintError ? ['parser'] : [],
        errorNode: isConstraintError ? 'validator' : 'parser',
        rows: initialRows,
        rowStatuses: baseStatuses,
        statusBadge: { text: isConstraintError ? 'CONSTRAINT ERROR' : 'SYNTAX ERROR', color: '#ef4444' },
        insertedCount: 0,
      },
    ];
  }

  const withInserted = [...initialRows, newRow];
  const insertedStatuses: Record<number, DmlRowStatus> = {
    ...baseStatuses,
    [newRow.id]: 'inserted',
  };

  return [
    {
      stepIndex: 0,
      query: params.query,
      title: { en: '1. Parse INSERT Statement', vi: '1. Phân tích câu lệnh INSERT' },
      explanation: {
        en: `The SQL Parser extracts target table "users" and prepares the new row values for (${newRow.name}, age=${newRow.age}, role=${newRow.role}).`,
        vi: `Bộ phân tích SQL xác định bảng đích "users" và tách các giá trị mới (${newRow.name}, age=${newRow.age}, role=${newRow.role}).`,
      },
      activeNode: 'parser',
      completedNodes: [],
      activeEdgeId: 'parse-to-validate',
      packetLabel: `Row: ${newRow.name}`,
      packetVariant: 'request',
      rows: initialRows,
      rowStatuses: baseStatuses,
      statusBadge: { text: 'PARSED', color: '#38bdf8' },
      insertedCount: 0,
    },
    {
      stepIndex: 1,
      query: params.query,
      title: { en: '2. Validate Schema & Primary Key', vi: '2. Kiểm tra kiểu & Khóa chính' },
      explanation: {
        en: `Verify column data types (id=${newRow.id} is unique, age=${newRow.age} and score=${newRow.score} are valid integers).`,
        vi: `Kiểm tra kiểu dữ liệu và ràng buộc: id=${newRow.id} không trùng lặp, age=${newRow.age} và score=${newRow.score} là số hợp lệ.`,
      },
      activeNode: 'validator',
      completedNodes: ['parser'],
      activeEdgeId: 'validate-to-table',
      packetLabel: 'Valid Schema ✓',
      packetVariant: 'handshake',
      rows: initialRows,
      rowStatuses: baseStatuses,
      statusBadge: { text: 'VALIDATED', color: '#fbbf24' },
      insertedCount: 0,
    },
    {
      stepIndex: 2,
      query: params.query,
      title: { en: `3. Append New Row (id=${newRow.id}) to Table`, vi: `3. Ghi dòng mới (id=${newRow.id}) vào bảng` },
      explanation: {
        en: `Allocate a new row slot in "users" and write id=${newRow.id}, name="${newRow.name}", role="${newRow.role}", city="${newRow.city}", score=${newRow.score}.`,
        vi: `Cấp phát vùng nhớ mới trong bảng "users" và ghi dòng id=${newRow.id}, name="${newRow.name}", role="${newRow.role}", city="${newRow.city}", score=${newRow.score}.`,
      },
      activeNode: 'table',
      completedNodes: ['parser', 'validator'],
      activeEdgeId: 'table-to-commit',
      packetLabel: `+1 Row (id=${newRow.id})`,
      packetVariant: 'response',
      rows: withInserted,
      rowStatuses: insertedStatuses,
      statusBadge: { text: 'ROW WRITTEN', color: '#10b981' },
      insertedCount: 1,
    },
    {
      stepIndex: 3,
      query: params.query,
      title: { en: '4. Commit Transaction (1 Row Inserted)', vi: '4. Xác nhận Commit (Đã thêm 1 dòng)' },
      explanation: {
        en: `Transaction committed! Table "users" now has ${withInserted.length} rows.`,
        vi: `Giao dịch hoàn tất (Commit)! Bảng "users" hiện có ${withInserted.length} dòng.`,
      },
      activeNode: 'commit',
      completedNodes: ['parser', 'validator', 'table', 'commit'],
      rows: withInserted,
      rowStatuses: insertedStatuses,
      statusBadge: { text: '1 ROW INSERTED', color: '#10b981' },
      insertedCount: 1,
    },
  ];
}
