import { useState } from 'react';
import { Pencil, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useI18n } from '../../../core/i18n';
import { getCommittedList } from './engine';
import { LinkedListParams, ListOpType } from './types';

interface Props {
  params: LinkedListParams;
  onChange: (next: LinkedListParams) => void;
}

const DEFAULT_VALUES = [10, 20, 30, 40];

export function LinkedListControls({ params, onChange }: Props) {
  const { locale } = useI18n();
  const [valInput, setValInput] = useState('25');
  const [idxInput, setIdxInput] = useState('2');

  const currentValues = getCommittedList(params);

  const runOp = (type: ListOpType) => {
    const value = Number(valInput.trim());
    const index = Number(idxInput.trim());
    onChange({
      values: currentValues,
      operation: {
        type,
        value: Number.isNaN(value) ? 0 : value,
        index: Number.isNaN(index) ? 0 : index,
      },
    });
  };

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <span style={{ fontSize: 13, color: 'var(--vt-text-muted)', fontWeight: 600 }}>
        {locale === 'vi' ? 'Giá trị:' : 'Value:'}
      </span>
      <input
        type="number"
        value={valInput}
        onChange={(e) => setValInput(e.target.value)}
        style={{
          width: 72,
          padding: '7px 9px',
          borderRadius: 8,
          border: '1px solid var(--vt-border-strong)',
          background: 'var(--vt-surface-2)',
          color: 'var(--vt-text)',
          fontSize: 13,
        }}
      />
      <span style={{ fontSize: 13, color: 'var(--vt-text-muted)', fontWeight: 600 }}>
        {locale === 'vi' ? 'Vị trí:' : 'Index:'}
      </span>
      <input
        type="number"
        value={idxInput}
        onChange={(e) => setIdxInput(e.target.value)}
        style={{
          width: 66,
          padding: '7px 9px',
          borderRadius: 8,
          border: '1px solid var(--vt-border-strong)',
          background: 'var(--vt-surface-2)',
          color: 'var(--vt-text)',
          fontSize: 13,
        }}
      />

      <button
        onClick={() => runOp('insert')}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '7px 11px',
          borderRadius: 8,
          border: 'none',
          background: 'var(--vt-accent)',
          color: 'var(--vt-accent-text)',
          fontWeight: 700,
          fontSize: 12.5,
          cursor: 'pointer',
        }}
      >
        <Plus size={14} /> {locale === 'vi' ? 'Thêm' : 'Insert'}
      </button>
      <button
        onClick={() => runOp('update')}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '7px 11px',
          borderRadius: 8,
          border: '1px solid #f59e0b',
          background: 'rgba(245, 158, 11, 0.14)',
          color: '#f59e0b',
          fontWeight: 700,
          fontSize: 12.5,
          cursor: 'pointer',
        }}
      >
        <Pencil size={13} /> {locale === 'vi' ? 'Sửa' : 'Update'}
      </button>
      <button
        onClick={() => runOp('delete')}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '7px 11px',
          borderRadius: 8,
          border: '1px solid #ef4444',
          background: 'rgba(239, 68, 68, 0.14)',
          color: '#ef4444',
          fontWeight: 700,
          fontSize: 12.5,
          cursor: 'pointer',
        }}
      >
        <Trash2 size={13} /> {locale === 'vi' ? 'Xoá' : 'Delete'}
      </button>
      <button
        onClick={() => runOp('traverse')}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '7px 11px',
          borderRadius: 8,
          border: '1px solid #10b981',
          background: 'rgba(16, 185, 129, 0.14)',
          color: '#10b981',
          fontWeight: 700,
          fontSize: 12.5,
          cursor: 'pointer',
        }}
      >
        <Play size={13} /> {locale === 'vi' ? 'Duyệt' : 'Traverse'}
      </button>
      <button
        onClick={() => onChange({ values: DEFAULT_VALUES, operation: { type: 'traverse' } })}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '7px 10px',
          borderRadius: 8,
          border: '1px solid var(--vt-border-strong)',
          background: 'var(--vt-surface-2)',
          color: 'var(--vt-text-muted)',
          fontWeight: 600,
          fontSize: 12,
          cursor: 'pointer',
          marginLeft: 'auto',
        }}
      >
        <RotateCcw size={13} /> {locale === 'vi' ? 'Mặc định' : 'Reset'}
      </button>
    </div>
  );
}
