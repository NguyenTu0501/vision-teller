import { VisualizationModule } from '../../../core/types';
import { SqlDeleteControls } from './Controls';
import { generateSqlDeleteSteps } from './engine';
import { SqlDeleteRenderer } from './Renderer';
import { SqlDeleteParams, SqlDeleteStep } from './types';

export const sqlDeleteVisualization: VisualizationModule<SqlDeleteParams, SqlDeleteStep> = {
  id: 'sql-delete',
  domain: 'database',
  title: {
    en: 'SQL DELETE FROM Execution',
    vi: 'Cách hoạt động của SQL DELETE',
  },
  description: {
    en: 'Write a DELETE FROM users WHERE ... query to watch how target rows are scanned, marked, removed, and committed.',
    vi: 'Nhập câu lệnh DELETE FROM users WHERE ... để quan sát cách CSDL quét dòng, đánh dấu xóa và Commit.',
  },
  defaultParams: {
    query: 'DELETE FROM users WHERE score < 80',
  },
  generateSteps: generateSqlDeleteSteps,
  Renderer: SqlDeleteRenderer,
  Controls: SqlDeleteControls,
};
