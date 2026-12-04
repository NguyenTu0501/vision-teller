import { SqlQueryControls } from '../shared/SqlQueryControls';
import { SqlInsertParams } from './types';

interface Props {
  params: SqlInsertParams;
  onChange: (next: SqlInsertParams) => void;
}

const PRESETS = [
  "INSERT INTO users (name, age, role, city, score) VALUES ('Hoa', 22, 'Engineer', 'Hanoi', 91)",
  "INSERT INTO users VALUES (7, 'Nam', 24, 'Designer', 'Danang', 87)",
  "INSERT INTO users (id, name, age) VALUES (1, 'Dup', 20)",
];

export function SqlInsertControls({ params, onChange }: Props) {
  return (
    <SqlQueryControls
      query={params.query}
      presets={PRESETS}
      placeholder="INSERT INTO users (name, age, role, city, score) VALUES ('Hoa', 22, 'Engineer', 'Hanoi', 91)"
      onChange={(query) => onChange({ query })}
    />
  );
}
