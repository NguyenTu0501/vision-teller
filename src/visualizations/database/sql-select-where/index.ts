import { VisualizationModule } from '../../../core/types';
import { SqlSelectControls } from './Controls';
import { generateSqlSelectSteps } from './engine';
import { SqlSelectRenderer } from './Renderer';
import { SqlSelectParams, SqlSelectStep } from './types';

export const sqlSelectWhereVisualization: VisualizationModule<
  SqlSelectParams,
  SqlSelectStep
> = {
  id: 'sql-select-where',
  domain: 'database',
  title: {
    en: 'SQL SELECT & WHERE Execution',
    vi: 'Cách hoạt động của SQL SELECT & WHERE',
  },
  description: {
    en: 'Type your own SELECT ... FROM users WHERE ... query and watch how rows are scanned, filtered, and projected into the result set.',
    vi: 'Nhập câu lệnh SELECT ... FROM users WHERE ... của riêng bạn để quan sát cách CSDL quét dòng, lọc điều kiện WHERE và chiếu cột SELECT.',
  },
  defaultParams: {
    query: 'SELECT name, role, score FROM users WHERE age >= 22',
  },
  generateSteps: generateSqlSelectSteps,
  Renderer: SqlSelectRenderer,
  Controls: SqlSelectControls,
};
