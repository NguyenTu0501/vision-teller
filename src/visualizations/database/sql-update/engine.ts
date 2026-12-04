import {
  ALL_COLUMNS,
  cloneUsers,
  DmlRowStatus,
  evaluateWhere,
  ParsedWhere,
  parseWhereClause,
  SqlColumn,
  UserRow,
} from '../shared/sqlCommon';
import { SqlUpdateParams, SqlUpdateStep } from './types';

interface Assignment {
  col: SqlColumn;
  rawVal: string;
}

function parseUpdateQuery(sql: string): {
  assignments?: Assignment[];
  where?: ParsedWhere;
  error?: { en: string; vi: string };
} {
  const cleaned = sql.trim().replace(/;+$/, '').replace(/\s+/g, ' ');
  const match = cleaned.match(/^UPDATE\s+(\w+)\s+SET\s+(.+?)(?:\s+WHERE\s+(.+))?$/i);

  if (!match) {
    return {
      error: {
        en: "Invalid UPDATE syntax. Use: UPDATE users SET col = val [WHERE condition]",
        vi: "Sai cú pháp UPDATE. Hãy dùng: UPDATE users SET cột = giá_trị [WHERE điều_kiện]",
      },
    };
  }

  const [, tableName, rawSet, rawWhere] = match;
  if (tableName.toLowerCase() !== 'users') {
    return {
      error: {
        en: `Unknown table "${tableName}". Only "users" exists.`,
        vi: `Không tìm thấy bảng "${tableName}". Chỉ có bảng "users".`,
      },
    };
  }

  const assignments: Assignment[] = [];
  for (const part of rawSet.split(',')) {
    const m = part.trim().match(/^(\w+)\s*=\s*(.+)$/);
    if (!m) {
      return {
        error: {
          en: `Invalid SET assignment: "${part.trim()}". Example: score = 99`,
          vi: `Phép gán SET không hợp lệ: "${part.trim()}". Ví dụ: score = 99`,
        },
      };
    }
    const col = m[1].toLowerCase() as SqlColumn;
    if (!ALL_COLUMNS.includes(col) || col === 'id') {
      return {
        error: {
          en: `Cannot update column "${m[1]}". Updatable: name, age, role, city, score.`,
          vi: `Không thể sửa cột "${m[1]}". Các cột hợp lệ: name, age, role, city, score.`,
        },
      };
    }
    const rawVal = m[2].trim().replace(/^['"]|['"]$/g, '');
    if ((col === 'age' || col === 'score') && Number.isNaN(Number(rawVal))) {
      return {
        error: {
          en: `Column "${col}" requires a numeric value, got "${rawVal}".`,
          vi: `Cột "${col}" yêu cầu giá trị số, nhận được "${rawVal}".`,
        },
      };
    }
    assignments.push({ col, rawVal });
  }

  const whereRes = parseWhereClause(rawWhere);
  if (whereRes.error || !whereRes.parsed) {
    return { error: whereRes.error };
  }

  return { assignments, where: whereRes.parsed };
}

export function generateSqlUpdateSteps(params: SqlUpdateParams): SqlUpdateStep[] {
  const rows = cloneUsers();
  const baseStatuses: Record<number, DmlRowStatus> = {};
  for (const r of rows) baseStatuses[r.id] = 'idle';

  const { assignments, where, error } = parseUpdateQuery(params.query);

  if (error || !assignments || !where) {
    return [
      {
        stepIndex: 0,
        query: params.query,
        title: { en: 'SQL Syntax / Column Error', vi: 'Lỗi cú pháp / tên cột SQL' },
        explanation: error ?? { en: 'Invalid UPDATE query.', vi: 'Câu lệnh UPDATE không hợp lệ.' },
        activeNode: 'parser',
        completedNodes: [],
        errorNode: 'parser',
        rows,
        rowStatuses: baseStatuses,
        changedCells: {},
        statusBadge: { text: 'SYNTAX ERROR', color: '#ef4444' },
        updatedCount: 0,
      },
    ];
  }

  const steps: SqlUpdateStep[] = [];
  let stepIndex = 0;

  steps.push({
    stepIndex: stepIndex++,
    query: params.query,
    title: { en: '1. Parse UPDATE & SET Plan', vi: '1. Phân tích lệnh UPDATE & SET' },
    explanation: {
      en: `Parse SET (${assignments.map((a) => `${a.col}=${a.rawVal}`).join(', ')}) on "users"${where.conditions.length > 0 ? ' with WHERE filter' : ' (no WHERE — all rows affected!)'}.`,
      vi: `Phân tích phép gán SET (${assignments.map((a) => `${a.col}=${a.rawVal}`).join(', ')}) trên bảng "users"${where.conditions.length > 0 ? ' kèm điều kiện WHERE' : ' (không có WHERE — cập nhật toàn bộ bảng!)'}.`,
    },
    activeNode: 'parser',
    completedNodes: [],
    activeEdgeId: 'parse-to-table',
    packetLabel: `SET ${assignments.length} col(s)`,
    packetVariant: 'request',
    rows: cloneUsers(rows),
    rowStatuses: { ...baseStatuses },
    changedCells: {},
    statusBadge: { text: 'PARSED', color: '#38bdf8' },
    updatedCount: 0,
  });

  const runningStatuses: Record<number, DmlRowStatus> = { ...baseStatuses };
  const matchedIds: number[] = [];

  for (const row of rows) {
    const passes = evaluateWhere(row, where);
    steps.push({
      stepIndex: stepIndex++,
      query: params.query,
      title: { en: `Scan Row id=${row.id} (${row.name})`, vi: `Quét dòng id=${row.id} (${row.name})` },
      explanation: {
        en: passes
          ? `Row id=${row.id} (${row.name}) matches WHERE → mark for UPDATE.`
          : `Row id=${row.id} (${row.name}) does not match WHERE → skip.`,
        vi: passes
          ? `Dòng id=${row.id} (${row.name}) thỏa mãn WHERE → đánh dấu cần UPDATE.`
          : `Dòng id=${row.id} (${row.name}) không thỏa mãn WHERE → bỏ qua.`,
      },
      activeNode: 'filter',
      completedNodes: ['parser', 'table'],
      activeEdgeId: 'table-to-filter',
      packetLabel: `Row #${row.id}: ${passes ? 'MATCH' : 'SKIP'}`,
      packetVariant: passes ? 'handshake' : 'error',
      rows: cloneUsers(rows),
      rowStatuses: { ...runningStatuses, [row.id]: 'scanning' },
      changedCells: {},
      statusBadge: { text: passes ? 'TARGET ROW' : 'SKIPPED', color: passes ? '#fbbf24' : '#64748b' },
      updatedCount: 0,
    });

    runningStatuses[row.id] = passes ? 'matched' : 'rejected';
    if (passes) matchedIds.push(row.id);
  }

  // Apply mutations
  const updatedRows = cloneUsers(rows);
  const changedCells: Record<number, SqlColumn[]> = {};
  const updatedStatuses: Record<number, DmlRowStatus> = { ...runningStatuses };

  for (const row of updatedRows) {
    if (matchedIds.includes(row.id)) {
      updatedStatuses[row.id] = 'updated';
      changedCells[row.id] = assignments.map((a) => a.col);
      for (const a of assignments) {
        if (a.col === 'age' || a.col === 'score') {
          row[a.col] = Number(a.rawVal);
        } else if (a.col !== 'id') {
          (row as UserRow)[a.col] = a.rawVal;
        }
      }
    }
  }

  steps.push({
    stepIndex: stepIndex++,
    query: params.query,
    title: {
      en: `Apply SET to ${matchedIds.length} Row(s)`,
      vi: `Cập nhật giá trị mới cho ${matchedIds.length} dòng`,
    },
    explanation: {
      en:
        matchedIds.length > 0
          ? `Write new values (${assignments.map((a) => `${a.col}=${a.rawVal}`).join(', ')}) to row(s) [${matchedIds.join(', ')}].`
          : 'No rows matched the WHERE condition, so 0 rows were modified.',
      vi:
        matchedIds.length > 0
          ? `Ghi giá trị mới (${assignments.map((a) => `${a.col}=${a.rawVal}`).join(', ')}) vào các dòng [${matchedIds.join(', ')}].`
          : 'Không có dòng nào thỏa mãn WHERE nên 0 dòng bị thay đổi.',
    },
    activeNode: 'mutate',
    completedNodes: ['parser', 'table', 'filter'],
    activeEdgeId: 'filter-to-mutate',
    packetLabel: `Mutate ${matchedIds.length} row(s)`,
    packetVariant: 'request',
    rows: updatedRows,
    rowStatuses: updatedStatuses,
    changedCells,
    statusBadge: { text: `MUTATED ${matchedIds.length}`, color: '#38bdf8' },
    updatedCount: matchedIds.length,
  });

  steps.push({
    stepIndex: stepIndex++,
    query: params.query,
    title: {
      en: `Commit (${matchedIds.length} Row(s) Updated)`,
      vi: `Hoàn tất Commit (Đã cập nhật ${matchedIds.length} dòng)`,
    },
    explanation: {
      en: `UPDATE committed! ${matchedIds.length} row(s) updated in table "users".`,
      vi: `Lệnh UPDATE đã Commit! Tổng cộng ${matchedIds.length} dòng đã được cập nhật trong bảng "users".`,
    },
    activeNode: 'commit',
    completedNodes: ['parser', 'table', 'filter', 'mutate', 'commit'],
    activeEdgeId: 'mutate-to-commit',
    packetLabel: `${matchedIds.length} updated`,
    packetVariant: 'response',
    rows: updatedRows,
    rowStatuses: updatedStatuses,
    changedCells,
    statusBadge: { text: `${matchedIds.length} UPDATED`, color: '#10b981' },
    updatedCount: matchedIds.length,
  });

  return steps;
}
