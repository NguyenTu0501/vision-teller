import { useState } from 'react';
import { useI18n } from '../../../core/i18n';
import { InsertionSortParams } from './types';

interface Props {
  params: InsertionSortParams;
  onChange: (next: InsertionSortParams) => void;
}

export function InsertionSortControls({ params, onChange }: Props) {
  const { locale } = useI18n();
  const [raw, setRaw] = useState(params.numbers.join(', '));

  const handleApply = () => {
    const parsed = raw
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n))
      .slice(0, 12);

    if (parsed.length >= 2) {
      onChange({ numbers: parsed });
    }
  };

  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
      <label style={{ fontSize: 14, color: 'var(--vt-text-muted)', fontWeight: 600 }}>
        {locale === 'vi' ? 'Dãy số đầu vào:' : 'Input array:'}
      </label>
      <input
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        placeholder="12, 11, 13, 5, 6"
        style={{
          padding: '8px 12px',
          borderRadius: 8,
          border: '1px solid var(--vt-border)',
          background: 'var(--vt-surface-2)',
          color: 'var(--vt-text)',
          minWidth: 220,
        }}
      />
      <button
        onClick={handleApply}
        style={{
          padding: '8px 14px',
          borderRadius: 8,
          border: 'none',
          background: 'var(--vt-accent)',
          color: 'var(--vt-accent-text)',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        {locale === 'vi' ? 'Cập nhật dữ liệu' : 'Apply Array'}
      </button>
    </div>
  );
}
