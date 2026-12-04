import { useState } from 'react';
import { Play } from 'lucide-react';
import { useI18n } from '../../../core/i18n';

interface Props {
  query: string;
  presets: string[];
  placeholder: string;
  onChange: (nextQuery: string) => void;
}

export function SqlQueryControls({ query, presets, placeholder, onChange }: Props) {
  const { locale } = useI18n();
  const [draft, setDraft] = useState(query);

  const apply = (next: string) => {
    setDraft(next);
    onChange(next);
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
            if (e.key === 'Enter') apply(draft);
          }}
          placeholder={placeholder}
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
          onClick={() => apply(draft)}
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
        {presets.map((preset) => {
          const active = query.trim() === preset;
          return (
            <button
              key={preset}
              onClick={() => apply(preset)}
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
