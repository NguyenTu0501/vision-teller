import { useState } from 'react';
import { Play } from 'lucide-react';
import { useI18n } from '../../../core/i18n';
import { SqlSelectParams } from './types';

interface Props {
  params: SqlSelectParams;
  onChange: (next: SqlSelectParams) => void;
}

const PRESETS = [
  'SELECT * FROM users',
  'SELECT name, role, score FROM users WHERE age >= 22',
  "SELECT id, name, city FROM users WHERE city = 'Hanoi' AND score > 80",
  "SELECT name, age FROM users WHERE role = 'Student' OR score >= 90",
];

export function SqlSelectControls({ params, onChange }: Props) {
  const { locale } = useI18n();
  const [draft, setDraft] = useState(params.query);

  const applyQuery = (q: string) => {
    setDraft(q);
    onChange({ query: q });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <label style={{ fontSize: 13.5, color: 'var(--vt-text-muted)', fontWeight: 600 }}>
          {locale === 'vi' ? 'Câu lệnh SQL:' : 'SQL Query:'}
        </label>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') applyQuery(draft);
          }}
          placeholder="SELECT name, age FROM users WHERE age >= 21"
          style={{
            flex: 1,
            minWidth: 260,
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid var(--vt-border-strong)',
            background: 'var(--vt-surface-2)',
            color: 'var(--vt-text)',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 13,
          }}
        />
        <button
          onClick={() => applyQuery(draft)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 8,
            border: 'none',
            background: 'var(--vt-accent)',
            color: 'var(--vt-accent-text)',
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          <Play size={14} />
          {locale === 'vi' ? 'Chạy truy vấn' : 'Run Query'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: 'var(--vt-text-muted)', fontWeight: 600 }}>
          {locale === 'vi' ? 'Mẫu nhanh:' : 'Presets:'}
        </span>
        {PRESETS.map((preset) => {
          const active = params.query.trim() === preset;
          return (
            <button
              key={preset}
              onClick={() => applyQuery(preset)}
              style={{
                padding: '4px 9px',
                borderRadius: 6,
                border: '1px solid',
                borderColor: active ? 'var(--vt-accent)' : 'var(--vt-border-strong)',
                background: active ? 'var(--vt-accent-soft)' : 'var(--vt-surface-2)',
                color: active ? 'var(--vt-accent)' : 'var(--vt-text-muted)',
                fontSize: 11.5,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                cursor: 'pointer',
              }}
            >
              {preset}
            </button>
          );
        })}
      </div>
    </div>
  );
}
