import { VisualizationModule } from '../../../core/types';
import { SqlAggregateControls } from './Controls';
import { generateSqlAggregateSteps } from './engine';
import { SqlAggregateRenderer } from './Renderer';
import { SqlAggregateParams, SqlAggregateStep } from './types';

export const sqlAggregateGroupByVisualization: VisualizationModule<
  SqlAggregateParams,
  SqlAggregateStep
> = {
  id: 'sql-aggregate-groupby',
  domain: 'database',
  title: {
    en: 'SQL Aggregate, GROUP BY, WHERE & HAVING',
    vi: 'SQL Tổng hợp (GROUP BY, WHERE & HAVING)',
  },
  description: {
    en: 'See the exact SQL execution order: FROM → WHERE (filter rows) → GROUP BY (buckets) → Aggregate (COUNT/SUM/AVG/MAX/MIN) → HAVING (filter groups).',
    vi: 'Quan sát thứ tự thực thi SQL: FROM → WHERE (lọc dòng) → GROUP BY (gom nhóm) → Hàm tổng hợp → HAVING (lọc nhóm).',
  },
  defaultParams: {
    aggFunc: 'SUM',
    groupBy: 'category',
    whereClause: "status = 'paid'",
    havingClause: '>= 200',
  },
  generateSteps: generateSqlAggregateSteps,
  Renderer: SqlAggregateRenderer,
  Controls: SqlAggregateControls,
};
