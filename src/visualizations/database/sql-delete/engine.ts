import {
  cloneUsers,
  DmlRowStatus,
  evaluateWhere,
  ParsedWhere,
  parseWhereClause,
} from '../shared/sqlCommon';
import { SqlDeleteParams, SqlDeleteStep } from './types';

function parseDeleteQuery(sql: string): {
  where?: ParsedWhere;
  error?: { en: string; vi: string };
} {
  const cleaned = sql.trim().replace(/;+$/, '').replace(/\s+/g, ' ');
  const match = cleaned.match(/^DELETE\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+))?$/i);

  if (!match) {
    return {
      error: {
        en: 'Invalid DELETE syntax. Use: DELETE FROM users [WHERE condition]',
        vi: 'Sai cú pháp DELETE. Hãy dùng: DELETE FROM users [WHERE điều_kiện]',
      },
    };
  }

  const [, tableName, rawWhere] = match;
  if (tableName.toLowerCase() !== 'users') {
    return {
      error: {
        en: `Unknown table "${tableName}". Only "users" exists.`,
        vi: `Không tìm thấy bảng "${tableName}". Chỉ có bảng "users".`,
      },
    };
  }

  const whereRes = parseWhereClause(rawWhere);
  if (whereRes.error || !whereRes.parsed) {
    return { error: whereRes.error };
  }

  return { where: whereRes.parsed };
}

export function generateSqlDeleteSteps(params: SqlDeleteParams): SqlDeleteStep[] {
  const rows = cloneUsers();
  const baseStatuses: Record<number, DmlRowStatus> = {};
  for (const r of rows) baseStatuses[r.id] = 'idle';

  const { where, error } = parseDeleteQuery(params.query);

  if (error || !where) {
    return [
      {
        stepIndex: 0,
        query: params.query,
        title: { en: 'SQL Syntax / Column Error', vi: 'Lỗi cú pháp / tên cột SQL' },
        explanation: error ?? { en: 'Invalid DELETE query.', vi: 'Câu lệnh DELETE không hợp lệ.' },
        activeNode: 'parser',
        completedNodes: [],
        errorNode: 'parser',
        rows,
        rowStatuses: baseStatuses,
        statusBadge: { text: 'SYNTAX ERROR', color: '#ef4444' },
        deletedCount: 0,
      },
    ];
  }

  const steps: SqlDeleteStep[] = [];
  let stepIndex = 0;

  steps.push({
    stepIndex: stepIndex++,
    query: params.query,
    title: { en: '1. Parse DELETE Statement', vi: '1. Phân tích lệnh DELETE' },
    explanation: {
      en:
        where.conditions.length > 0
          ? `Parse DELETE FROM users with ${where.conditions.length} WHERE condition(s).`
          : 'Warning: No WHERE clause specified — every row in "users" will be deleted!',
      vi:
        where.conditions.length > 0
          ? `Phân tích DELETE FROM users với ${where.conditions.length} điều kiện WHERE.`
          : 'Cảnh báo: Không có mệnh đề WHERE — toàn bộ các dòng trong bảng "users" sẽ bị xóa!',
    },
    activeNode: 'parser',
    completedNodes: [],
    activeEdgeId: 'parse-to-table',
    packetLabel: where.conditions.length > 0 ? 'Filtered Delete' : 'Full Delete!',
    packetVariant: where.conditions.length > 0 ? 'request' : 'error',
    rows: cloneUsers(rows),
    rowStatuses: { ...baseStatuses },
    statusBadge: { text: 'PARSED', color: '#38bdf8' },
    deletedCount: 0,
  });

  const runningStatuses: Record<number, DmlRowStatus> = { ...baseStatuses };
  const targetIds: number[] = [];

  for (const row of rows) {
    const passes = evaluateWhere(row, where);
    steps.push({
      stepIndex: stepIndex++,
      query: params.query,
      title: { en: `Scan Row id=${row.id} (${row.name})`, vi: `Quét dòng id=${row.id} (${row.name})` },
      explanation: {
        en: passes
          ? `Row id=${row.id} (${row.name}) matches WHERE → mark for deletion.`
          : `Row id=${row.id} (${row.name}) does not match WHERE → keep.`,
        vi: passes
          ? `Dòng id=${row.id} (${row.name}) thỏa mãn WHERE → đánh dấu để xóa.`
          : `Dòng id=${row.id} (${row.name}) không thỏa mãn WHERE → giữ lại.`,
      },
      activeNode: 'filter',
      completedNodes: ['parser', 'table'],
      activeEdgeId: 'table-to-filter',
      packetLabel: `Row #${row.id}: ${passes ? 'DELETE' : 'KEEP'}`,
      packetVariant: passes ? 'error' : 'response',
      rows: cloneUsers(rows),
      rowStatuses: { ...runningStatuses, [row.id]: 'scanning' },
      statusBadge: { text: passes ? 'MARK DELETE' : 'KEEP ROW', color: passes ? '#ef4444' : '#64748b' },
      deletedCount: 0,
    });

    runningStatuses[row.id] = passes ? 'deleted' : 'rejected';
    if (passes) targetIds.push(row.id);
  }

  // Step showing rows struck through before physical removal
  steps.push({
    stepIndex: stepIndex++,
    query: params.query,
    title: {
      en: `Mark ${targetIds.length} Row(s) for Removal`,
      vi: `Đánh dấu xóa ${targetIds.length} dòng`,
    },
    explanation: {
      en:
        targetIds.length > 0
          ? `Rows [${targetIds.join(', ')}] are marked as deleted and will be removed from the table.`
          : 'No rows matched WHERE, so 0 rows will be removed.',
      vi:
        targetIds.length > 0
          ? `Các dòng [${targetIds.join(', ')}] đã được đánh dấu xóa và chuẩn bị loại bỏ khỏi bảng.`
          : 'Không có dòng nào thỏa mãn WHERE nên 0 dòng bị xóa.',
    },
    activeNode: 'remove',
    completedNodes: ['parser', 'table', 'filter'],
    activeEdgeId: 'filter-to-remove',
    packetLabel: `Remove ${targetIds.length} row(s)`,
    packetVariant: 'error',
    rows: cloneUsers(rows),
    rowStatuses: { ...runningStatuses },
    statusBadge: { text: `DELETING ${targetIds.length}`, color: '#ef4444' },
    deletedCount: targetIds.length,
  });

  // Final committed table with rows removed
  const remainingRows = rows.filter((r) => !targetIds.includes(r.id));
  const finalStatuses: Record<number, DmlRowStatus> = {};
  for (const r of remainingRows) finalStatuses[r.id] = 'idle';

  steps.push({
    stepIndex: stepIndex++,
    query: params.query,
    title: {
      en: `Commit (${targetIds.length} Deleted, ${remainingRows.length} Remaining)`,
      vi: `Hoàn tất Commit (Đã xóa ${targetIds.length}, còn ${remainingRows.length} dòng)`,
    },
    explanation: {
      en: `DELETE committed! ${targetIds.length} row(s) removed; table "users" now has ${remainingRows.length} row(s).`,
      vi: `Lệnh DELETE đã Commit! Đã xóa ${targetIds.length} dòng; bảng "users" hiện còn ${remainingRows.length} dòng.`,
    },
    activeNode: 'commit',
    completedNodes: ['parser', 'table', 'filter', 'remove', 'commit'],
    activeEdgeId: 'remove-to-commit',
    packetLabel: `${targetIds.length} deleted`,
    packetVariant: 'response',
    rows: remainingRows,
    rowStatuses: finalStatuses,
    statusBadge: { text: `${targetIds.length} DELETED`, color: '#10b981' },
    deletedCount: targetIds.length,
  });

  return steps;
}
