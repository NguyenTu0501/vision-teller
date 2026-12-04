import { useState } from 'react';
import { Play } from 'lucide-react';
import { useI18n } from '../../../core/i18n';
import { AggFunc, GroupByCol, SqlAggregateParams } from './types';

interface Props {
  params: SqlAggregateParams;
  onChange: (next: SqlAggregateParams) => void;
}

const AGG_FUNCS: AggFunc[] = ['COUNT', 'SUM', 'AVG', 'MAX', 'MIN'];
const GROUP_COLS: GroupByCol[] = ['category', 'city', 'status'];

const WHERE_PRESETS = [
  { label: { en: 'None', vi: 'Không' }, value: '' },
  { label: { en: "status = 'paid'", vi: "status = 'paid'" }, value: "status = 'paid'" },
  { label: { en: 'amount >= 80', vi: 'amount >= 80' }, value: 'amount >= 80' },
];

const HAVING_PRESETS = [
  { label: { en: 'None', vi: 'Không' }, value: '' },
  { label: { en: '>= 2', vi: '>= 2' }, value: '>= 2' },
  { label: { en: '>= 200', vi: '>= 200' }, value: '>= 200' },
];

export function SqlAggregateControls({ params, onChange }: Props) {
  const { locale, t } = useI18n();
  const [whereDraft, setWhereDraft] = useState(params.whereClause);
  const [havingDraft, setHavingDraft] = useState(params.havingClause);

  const applyFilters = (w = whereDraft, h = havingDraft) => {
    setWhereDraft(w);
    setHavingDraft(h);
    onChange({ ...params, whereClause: w, havingClause: h });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Row 1: Aggregate Function & GROUP BY */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, color: 'var(--vt-text-muted)', fontWeight: 600 }}>
          {locale === 'vi' ? 'Hàm tổng hợp:' : 'Aggregate:'}
        </span>
        {AGG_FUNCS.map((fn) => {
          const active = params.aggFunc === fn;
          return (
            <button
              key={fn}
              onClick={() => onChange({ ...params, aggFunc: fn })}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid',
                borderColor: active ? 'var(--vt-accent)' : 'var(--vt-border-strong)',
                background: active ? 'var(--vt-accent)' : 'var(--vt-surface-2)',
                color: active ? 'var(--vt-accent-text)' : 'var(--vt-text)',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {fn === 'COUNT' ? 'COUNT(*)' : `${fn}(amount)`}
            </button>
          );
        })}

        <span style={{ fontSize: 13, color: 'var(--vt-text-muted)', fontWeight: 600, marginLeft: 6 }}>
          GROUP BY:
        </span>
        {GROUP_COLS.map((col) => {
          const active = params.groupBy === col;
          return (
            <button
              key={col}
              onClick={() => onChange({ ...params, groupBy: col })}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid',
                borderColor: active ? '#8b5cf6' : 'var(--vt-border-strong)',
                background: active ? 'rgba(139, 92, 246, 0.2)' : 'var(--vt-surface-2)',
                color: active ? '#a78bfa' : 'var(--vt-text)',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {col}
            </button>
          );
        })}
      </div>

      {/* Row 2: Optional WHERE & HAVING */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12.5, color: 'var(--vt-text-muted)', fontWeight: 600 }}>WHERE:</span>
        <input
          value={whereDraft}
          onChange={(e) => setWhereDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') applyFilters();
          }}
          placeholder="status = 'paid'"
          style={{
            width: 145,
            padding: '6px 9px',
            borderRadius: 8,
            border: '1px solid var(--vt-border-strong)',
            background: 'var(--vt-surface-2)',
            color: 'var(--vt-text)',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 12,
          }}
        />
        {WHERE_PRESETS.map((p) => (
          <button
            key={`w-${p.value}`}
            onClick={() => applyFilters(p.value, havingDraft)}
            style={{
              padding: '4px 8px',
              borderRadius: 6,
              border: '1px solid var(--vt-border-strong)',
              background: params.whereClause.trim() === p.value ? 'var(--vt-accent-soft)' : 'var(--vt-surface-2)',
              color: params.whereClause.trim() === p.value ? 'var(--vt-accent)' : 'var(--vt-text-muted)',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            {t(p.label)}
          </button>
        ))}

        <span style={{ fontSize: 12.5, color: 'var(--vt-text-muted)', fontWeight: 600, marginLeft: 6 }}>HAVING:</span>
        <input
          value={havingDraft}
          onChange={(e) => setHavingDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') applyFilters();
          }}
          placeholder=">= 200"
          style={{
            width: 100,
            padding: '6px 9px',
            borderRadius: 8,
            border: '1px solid var(--vt-border-strong)',
            background: 'var(--vt-surface-2)',
            color: 'var(--vt-text)',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 12,
          }}
        />
        {HAVING_PRESETS.map((p) => (
          <button
            key={`h-${p.value}`}
            onClick={() => applyFilters(whereDraft, p.value)}
            style={{
              padding: '4px 8px',
              borderRadius: 6,
              border: '1px solid var(--vt-border-strong)',
              background: params.havingClause.trim() === p.value ? 'var(--vt-accent-soft)' : 'var(--vt-surface-2)',
              color: params.havingClause.trim() === p.value ? 'var(--vt-accent)' : 'var(--vt-text-muted)',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            {t(p.label)}
          </button>
        ))}

        <button
          onClick={() => applyFilters()}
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
            fontSize: 12,
            cursor: 'pointer',
            marginLeft: 'auto',
          }}
        >
          <Play size={13} /> {locale === 'vi' ? 'Chạy' : 'Run'}
        </button>
      </div>
    </div>
  );
}
