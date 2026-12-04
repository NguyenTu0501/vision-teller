import { VisualizationModule } from '../../../core/types';
import { SqlJoinControls } from './Controls';
import { generateSqlJoinSteps } from './engine';
import { SqlJoinRenderer } from './Renderer';
import { SqlJoinParams, SqlJoinStep } from './types';

export const sqlJoinVisualization: VisualizationModule<SqlJoinParams, SqlJoinStep> = {
  id: 'sql-join',
  domain: 'database',
  title: {
    en: 'SQL JOINs (INNER, LEFT, RIGHT, FULL)',
    vi: 'SQL JOIN Bảng (INNER, LEFT, RIGHT, FULL)',
  },
  description: {
    en: 'Compare INNER, LEFT, RIGHT, and FULL OUTER JOIN across employees and departments with optional WHERE filtering.',
    vi: 'So sánh INNER, LEFT, RIGHT và FULL OUTER JOIN giữa bảng employees và departments kèm điều kiện lọc tùy chọn.',
  },
  defaultParams: {
    joinType: 'INNER',
    condition: '',
  },
  generateSteps: generateSqlJoinSteps,
  Renderer: SqlJoinRenderer,
  Controls: SqlJoinControls,
};
