import { VisualizationModule } from '../../../core/types';
import { SqlInsertControls } from './Controls';
import { generateSqlInsertSteps } from './engine';
import { SqlInsertRenderer } from './Renderer';
import { SqlInsertParams, SqlInsertStep } from './types';

export const sqlInsertVisualization: VisualizationModule<SqlInsertParams, SqlInsertStep> = {
  id: 'sql-insert',
  domain: 'database',
  title: {
    en: 'SQL INSERT INTO Execution',
    vi: 'Cách hoạt động của SQL INSERT',
  },
  description: {
    en: 'Enter an INSERT INTO users query to see schema validation, Primary Key checks, row allocation, and commit.',
    vi: 'Nhập câu lệnh INSERT INTO users để quan sát kiểm tra kiểu dữ liệu, khóa chính, ghi dòng mới và Commit.',
  },
  defaultParams: {
    query: "INSERT INTO users (name, age, role, city, score) VALUES ('Hoa', 22, 'Engineer', 'Hanoi', 91)",
  },
  generateSteps: generateSqlInsertSteps,
  Renderer: SqlInsertRenderer,
  Controls: SqlInsertControls,
};
