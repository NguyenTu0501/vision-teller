import { SqlQueryControls } from '../shared/SqlQueryControls';
import { SqlUpdateParams } from './types';

interface Props {
  params: SqlUpdateParams;
  onChange: (next: SqlUpdateParams) => void;
}

const PRESETS = [
  "UPDATE users SET score = 99 WHERE name = 'An'",
  "UPDATE users SET role = 'Senior', score = 95 WHERE age >= 25",
  "UPDATE users SET city = 'Hanoi' WHERE role = 'Student' AND score < 80",
];

export function SqlUpdateControls({ params, onChange }: Props) {
  return (
    <SqlQueryControls
      query={params.query}
      presets={PRESETS}
      placeholder="UPDATE users SET score = 99 WHERE name = 'An'"
      onChange={(query) => onChange({ query })}
    />
  );
}
