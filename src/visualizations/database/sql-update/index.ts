import { VisualizationModule } from '../../../core/types';
import { SqlUpdateControls } from './Controls';
import { generateSqlUpdateSteps } from './engine';
import { SqlUpdateRenderer } from './Renderer';
import { SqlUpdateParams, SqlUpdateStep } from './types';

export const sqlUpdateVisualization: VisualizationModule<SqlUpdateParams, SqlUpdateStep> = {
  id: 'sql-update',
  domain: 'database',
  title: {
    en: 'SQL UPDATE & SET Execution',
    vi: 'Cách hoạt động của SQL UPDATE',
  },
  description: {
    en: 'Write an UPDATE users SET ... WHERE ... query to watch how target rows are located, modified in-place, and committed.',
    vi: 'Nhập câu lệnh UPDATE users SET ... WHERE ... để xem cách CSDL tìm dòng mục tiêu, ghi đè giá trị mới và Commit.',
  },
  defaultParams: {
    query: "UPDATE users SET role = 'Senior', score = 95 WHERE age >= 25",
  },
  generateSteps: generateSqlUpdateSteps,
  Renderer: SqlUpdateRenderer,
  Controls: SqlUpdateControls,
};
