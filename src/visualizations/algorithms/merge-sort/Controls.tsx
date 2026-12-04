import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import { useI18n } from '../../../core/i18n';
import { MergeSortParams } from './types';

interface Props {
  params: MergeSortParams;
  onChange: (next: MergeSortParams) => void;
}

export function MergeSortControls({ params, onChange }: Props) {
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

  const handleRandom = () => {
    const next = Array.from({ length: 8 }, () => Math.floor(Math.random() * 85) + 10);
    setRaw(next.join(', '));
    onChange({ numbers: next });
  };

  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
      <label style={{ fontSize: 14, color: 'var(--vt-text-muted)', fontWeight: 600 }}>
        {locale === 'vi' ? 'Dãy số đầu vào:' : 'Input array:'}
      </label>
      <input
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        placeholder="38, 27, 43, 3, 9, 82, 10, 19"
        style={{
          padding: '8px 12px',
          borderRadius: 8,
          border: '1px solid var(--vt-border-strong)',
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
      <button
        onClick={handleRandom}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 12px',
          borderRadius: 8,
          border: '1px solid var(--vt-border-strong)',
          background: 'var(--vt-surface-2)',
          color: 'var(--vt-text)',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        <Shuffle size={14} />
        {locale === 'vi' ? 'Ngẫu nhiên' : 'Random'}
      </button>
    </div>
  );
}
