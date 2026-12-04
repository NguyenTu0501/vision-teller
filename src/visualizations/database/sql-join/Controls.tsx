import { useState } from 'react';
import { Play } from 'lucide-react';
import { useI18n } from '../../../core/i18n';
import { JoinType, SqlJoinParams } from './types';

interface Props {
  params: SqlJoinParams;
  onChange: (next: SqlJoinParams) => void;
}

const JOIN_TYPES: { id: JoinType; label: string }[] = [
  { id: 'INNER', label: 'INNER JOIN' },
  { id: 'LEFT', label: 'LEFT JOIN' },
  { id: 'RIGHT', label: 'RIGHT JOIN' },
  { id: 'FULL', label: 'FULL JOIN' },
];

const COND_PRESETS = [
  { label: { en: 'No Extra Filter', vi: 'Không lọc thêm' }, value: '' },
  { label: { en: 'e.salary >= 1800', vi: 'e.salary >= 1800' }, value: 'e.salary >= 1800' },
  { label: { en: 'd.floor = 3', vi: 'd.floor = 3' }, value: 'd.floor = 3' },
  { label: { en: "d.dept_name = 'Design'", vi: "d.dept_name = 'Design'" }, value: "d.dept_name = 'Design'" },
];

export function SqlJoinControls({ params, onChange }: Props) {
  const { locale, t } = useI18n();
  const [condDraft, setCondDraft] = useState(params.condition);

  const applyCondition = (cond: string) => {
    setCondDraft(cond);
    onChange({ ...params, condition: cond });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Row 1: Join Type Selector */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13.5, color: 'var(--vt-text-muted)', fontWeight: 600 }}>
          {locale === 'vi' ? 'Loại JOIN:' : 'Join Type:'}
        </span>
        {JOIN_TYPES.map((jt) => {
          const active = params.joinType === jt.id;
          return (
            <button
              key={jt.id}
              onClick={() => onChange({ ...params, joinType: jt.id })}
              style={{
                padding: '7px 12px',
                borderRadius: 8,
                border: '1px solid',
                borderColor: active ? 'var(--vt-accent)' : 'var(--vt-border-strong)',
                background: active ? 'var(--vt-accent)' : 'var(--vt-surface-2)',
                color: active ? 'var(--vt-accent-text)' : 'var(--vt-text)',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {jt.label}
            </button>
          );
        })}
      </div>

      {/* Row 2: Optional WHERE Condition */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, color: 'var(--vt-text-muted)', fontWeight: 600 }}>
          {locale === 'vi' ? 'Điều kiện thêm (WHERE):' : 'Extra Condition (WHERE):'}
        </span>
        <input
          value={condDraft}
          onChange={(e) => setCondDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') applyCondition(condDraft);
          }}
          placeholder="e.salary >= 1800"
          style={{
            minWidth: 190,
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid var(--vt-border-strong)',
            background: 'var(--vt-surface-2)',
            color: 'var(--vt-text)',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 12.5,
          }}
        />
        <button
          onClick={() => applyCondition(condDraft)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '6px 11px',
            borderRadius: 8,
            border: 'none',
            background: 'var(--vt-accent)',
            color: 'var(--vt-accent-text)',
            fontWeight: 700,
            fontSize: 12.5,
            cursor: 'pointer',
          }}
        >
          <Play size={13} /> {locale === 'vi' ? 'Áp dụng' : 'Apply'}
        </button>

        {COND_PRESETS.map((p) => {
          const active = params.condition.trim() === p.value;
          return (
            <button
              key={p.value || 'none'}
              onClick={() => applyCondition(p.value)}
              style={{
                padding: '4px 9px',
                borderRadius: 6,
                border: '1px solid',
                borderColor: active ? 'var(--vt-accent)' : 'var(--vt-border-strong)',
                background: active ? 'var(--vt-accent-soft)' : 'var(--vt-surface-2)',
                color: active ? 'var(--vt-accent)' : 'var(--vt-text-muted)',
                fontSize: 11.5,
                cursor: 'pointer',
              }}
            >
              {t(p.label)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
