import { useState } from 'react';
import { Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useI18n } from '../../../core/i18n';
import { getCommittedNodes } from './engine';
import { BinaryTreeParams, TreeOpType } from './types';

interface Props {
  params: BinaryTreeParams;
  onChange: (next: BinaryTreeParams) => void;
}

const DEFAULT_NODES = [50, 30, 70, 20, 40, 60, 80];

export function BinaryTreeControls({ params, onChange }: Props) {
  const { locale } = useI18n();
  const [nodeInput, setNodeInput] = useState('55');
  const [searchInput, setSearchInput] = useState('40');

  const currentNodes = getCommittedNodes(params);
  const rootValue = currentNodes[0];

  const runOp = (type: TreeOpType, value?: number, overrideNodes?: number[]) => {
    const base = overrideNodes ?? currentNodes;
    onChange({
      nodes: base,
      operation: { type, value },
    });
  };

  const handleInsert = () => {
    const v = Number(nodeInput.trim());
    if (!Number.isNaN(v)) runOp('insert', v);
  };

  const handleDelete = () => {
    const v = Number(nodeInput.trim());
    if (!Number.isNaN(v)) runOp('delete', v);
  };

  const handleDeleteRoot = () => {
    if (rootValue !== undefined) runOp('delete', rootValue);
  };

  const handleSearch = (type: 'bfs' | 'dfs') => {
    const v = Number(searchInput.trim());
    if (!Number.isNaN(v)) runOp(type, v);
  };

  const handleResetTree = () => {
    onChange({ nodes: DEFAULT_NODES, operation: { type: 'bft' } });
  };

  const isOpActive = (t: TreeOpType) => params.operation.type === t;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Row 1: Insert / Delete / Delete Root / Reset */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, color: 'var(--vt-text-muted)', fontWeight: 600 }}>
          {locale === 'vi' ? 'Giá trị Node:' : 'Node Value:'}
        </span>
        <input
          type="number"
          value={nodeInput}
          onChange={(e) => setNodeInput(e.target.value)}
          style={{
            width: 82,
            padding: '7px 10px',
            borderRadius: 8,
            border: '1px solid var(--vt-border-strong)',
            background: 'var(--vt-surface-2)',
            color: 'var(--vt-text)',
            fontSize: 13,
          }}
        />
        <button
          onClick={handleInsert}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '7px 12px',
            borderRadius: 8,
            border: 'none',
            background: 'var(--vt-accent)',
            color: 'var(--vt-accent-text)',
            fontWeight: 700,
            fontSize: 12.5,
            cursor: 'pointer',
          }}
        >
          <Plus size={14} /> {locale === 'vi' ? 'Thêm Node' : 'Add Node'}
        </button>
        <button
          onClick={handleDelete}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '7px 12px',
            borderRadius: 8,
            border: '1px solid #ef4444',
            background: 'rgba(239, 68, 68, 0.14)',
            color: '#ef4444',
            fontWeight: 700,
            fontSize: 12.5,
            cursor: 'pointer',
          }}
        >
          <Trash2 size={14} /> {locale === 'vi' ? 'Xoá Node' : 'Delete Node'}
        </button>
        {rootValue !== undefined && (
          <button
            onClick={handleDeleteRoot}
            style={{
              padding: '7px 12px',
              borderRadius: 8,
              border: '1px solid #f59e0b',
              background: 'rgba(245, 158, 11, 0.14)',
              color: '#f59e0b',
              fontWeight: 700,
              fontSize: 12.5,
              cursor: 'pointer',
            }}
          >
            {locale === 'vi' ? `Xoá Root (${rootValue})` : `Delete Root (${rootValue})`}
          </button>
        )}
        <button
          onClick={handleResetTree}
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
          <RotateCcw size={13} /> {locale === 'vi' ? 'Cây mặc định' : 'Reset Tree'}
        </button>
      </div>

      {/* Row 2: BFT, DFT, BFS, DFS */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, color: 'var(--vt-text-muted)', fontWeight: 600 }}>
          {locale === 'vi' ? 'Duyệt:' : 'Traverse:'}
        </span>
        {(
          [
            { id: 'bft', label: 'BFT (Level)' },
            { id: 'dft-preorder', label: 'DFT Preorder' },
            { id: 'dft-inorder', label: 'DFT Inorder' },
            { id: 'dft-postorder', label: 'DFT Postorder' },
          ] as const
        ).map((item) => {
          const active = isOpActive(item.id);
          return (
            <button
              key={item.id}
              onClick={() => runOp(item.id)}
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
              {item.label}
            </button>
          );
        })}

        <span style={{ fontSize: 13, color: 'var(--vt-text-muted)', fontWeight: 600, marginLeft: 6 }}>
          {locale === 'vi' ? 'Tìm:' : 'Search:'}
        </span>
        <input
          type="number"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          style={{
            width: 72,
            padding: '6px 8px',
            borderRadius: 8,
            border: '1px solid var(--vt-border-strong)',
            background: 'var(--vt-surface-2)',
            color: 'var(--vt-text)',
            fontSize: 12.5,
          }}
        />
        <button
          onClick={() => handleSearch('bfs')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid',
            borderColor: isOpActive('bfs') ? 'var(--vt-accent)' : 'var(--vt-border-strong)',
            background: isOpActive('bfs') ? 'var(--vt-accent)' : 'var(--vt-surface-2)',
            color: isOpActive('bfs') ? 'var(--vt-accent-text)' : 'var(--vt-text)',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <Search size={12} /> BFS
        </button>
        <button
          onClick={() => handleSearch('dfs')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid',
            borderColor: isOpActive('dfs') ? 'var(--vt-accent)' : 'var(--vt-border-strong)',
            background: isOpActive('dfs') ? 'var(--vt-accent)' : 'var(--vt-surface-2)',
            color: isOpActive('dfs') ? 'var(--vt-accent-text)' : 'var(--vt-text)',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <Search size={12} /> DFS
        </button>
      </div>
    </div>
  );
}
