import { SqlQueryControls } from '../shared/SqlQueryControls';
import { SqlDeleteParams } from './types';

interface Props {
  params: SqlDeleteParams;
  onChange: (next: SqlDeleteParams) => void;
}

const PRESETS = [
  'DELETE FROM users WHERE id = 6',
  'DELETE FROM users WHERE score < 80',
  "DELETE FROM users WHERE city = 'HCMC' AND age < 25",
];

export function SqlDeleteControls({ params, onChange }: Props) {
  return (
    <SqlQueryControls
      query={params.query}
      presets={PRESETS}
      placeholder="DELETE FROM users WHERE score < 80"
      onChange={(query) => onChange({ query })}
    />
  );
}
