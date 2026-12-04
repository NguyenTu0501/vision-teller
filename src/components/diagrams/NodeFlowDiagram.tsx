import { ComponentType, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '../../core/i18n';
import { LocalizedText } from '../../core/types';

export type FlowVariant = 'request' | 'response' | 'handshake' | 'cache' | 'error';

export interface FlowNode {
  id: string;
  label: LocalizedText;
  sublabel?: LocalizedText;
  icon: ComponentType<{ size?: string | number; color?: string }>;
  x: number;
  y: number;
  status?: 'idle' | 'active' | 'completed' | 'error' | 'cached';
  badge?: string;
}

export interface FlowEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  curve?: number;
  active?: boolean;
  variant?: FlowVariant;
}

export interface ActivePacket {
  edgeId: string;
  label: string;
  variant: FlowVariant;
}

interface Props {
  nodes: FlowNode[];
  edges: FlowEdge[];
  activePacket?: ActivePacket;
  height?: number;
}

const NODE_HALF_W = 76;
const NODE_HALF_H = 42;

const VARIANT_COLORS: Record<FlowVariant, string> = {
  request: '#38bdf8',
  response: '#34d399',
  handshake: '#fbbf24',
  cache: '#a78bfa',
  error: '#f87171',
};

const NODE_STYLES: Record<
  NonNullable<FlowNode['status']>,
  { border: string; bg: string; icon: string; glow: string }
> = {
  idle: { border: 'var(--vt-border-strong)', bg: 'var(--vt-surface)', icon: 'var(--vt-text-muted)', glow: 'none' },
  active: {
    border: 'var(--vt-accent)',
    bg: 'var(--vt-accent-soft)',
    icon: 'var(--vt-accent)',
    glow: '0 0 22px rgba(56, 189, 248, 0.28)',
  },
  completed: { border: '#10b981', bg: 'var(--vt-surface)', icon: '#10b981', glow: 'none' },
  cached: {
    border: '#a78bfa',
    bg: 'rgba(167, 139, 250, 0.12)',
    icon: '#a78bfa',
    glow: '0 0 16px rgba(167, 139, 250, 0.18)',
  },
  error: {
    border: '#ef4444',
    bg: 'rgba(239, 68, 68, 0.12)',
    icon: '#ef4444',
    glow: '0 0 18px rgba(239, 68, 68, 0.25)',
  },
};

function boxBorderDistance(ux: number, uy: number): number {
  const tx = Math.abs(ux) > 1e-4 ? NODE_HALF_W / Math.abs(ux) : Infinity;
  const ty = Math.abs(uy) > 1e-4 ? NODE_HALF_H / Math.abs(uy) : Infinity;
  return Math.min(tx, ty);
}

function computeEdgeGeometry(from: FlowNode, to: FlowNode, width: number, height: number, curve = 0) {
  const x1 = (from.x / 100) * width;
  const y1 = (from.y / 100) * height;
  const x2 = (to.x / 100) * width;
  const y2 = (to.y / 100) * height;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const dist = boxBorderDistance(ux, uy);
  const perpShift = curve * 0.22;

  const sx = x1 + ux * dist + nx * perpShift;
  const sy = y1 + uy * dist + ny * perpShift;
  const ex = x2 - ux * (dist + 4) + nx * perpShift;
  const ey = y2 - uy * (dist + 4) + ny * perpShift;

  const cx = (sx + ex) / 2 + nx * curve;
  const cy = (sy + ey) / 2 + ny * curve;
  const mx = 0.25 * sx + 0.5 * cx + 0.25 * ex;
  const my = 0.25 * sy + 0.5 * cy + 0.25 * ey;

  return {
    path: `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`,
    sx,
    sy,
    mx,
    my,
    ex,
    ey,
  };
}

export function NodeFlowDiagram({ nodes, edges, activePacket, height = 460 }: Props) {
  const { t } = useI18n();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 900, height });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) {
        setSize({ width: el.clientWidth, height: el.clientHeight || height });
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [height]);

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const packetEdge = activePacket ? edges.find((e) => e.id === activePacket.edgeId) : undefined;
  const packetFrom = packetEdge ? nodeMap.get(packetEdge.from) : undefined;
  const packetTo = packetEdge ? nodeMap.get(packetEdge.to) : undefined;
  const packetGeom =
    packetEdge && packetFrom && packetTo
      ? computeEdgeGeometry(packetFrom, packetTo, size.width, size.height, packetEdge.curve)
      : null;

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height,
        background: 'var(--vt-stage)',
        borderRadius: 14,
        border: '1px solid var(--vt-border)',
        overflow: 'hidden',
      }}
    >
      {/* SVG Edge Layer (1:1 pixel coordinates) */}
      <svg
        viewBox={`0 0 ${size.width} ${size.height}`}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <defs>
          {(Object.keys(VARIANT_COLORS) as FlowVariant[]).map((variant) => (
            <marker
              key={variant}
              id={`arrow-${variant}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={VARIANT_COLORS[variant]} />
            </marker>
          ))}
          <marker id="arrow-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#475569" />
          </marker>
        </defs>

        {edges.map((edge) => {
          const from = nodeMap.get(edge.from);
          const to = nodeMap.get(edge.to);
          if (!from || !to) return null;

          const geom = computeEdgeGeometry(from, to, size.width, size.height, edge.curve);
          const variant = edge.variant ?? 'request';
          const color = edge.active ? VARIANT_COLORS[variant] : '#475569';

          return (
            <g key={edge.id}>
              <path
                d={geom.path}
                fill="none"
                stroke={color}
                strokeWidth={edge.active ? 2.5 : 1.5}
                strokeOpacity={edge.active ? 0.45 : 0.7}
                markerEnd={edge.active ? `url(#arrow-${variant})` : 'url(#arrow-dim)'}
              />
              {edge.active && (
                <motion.path
                  d={geom.path}
                  fill="none"
                  stroke={color}
                  strokeWidth={2.5}
                  strokeDasharray="10 8"
                  initial={{ strokeDashoffset: 36 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Edge Labels */}
      {edges.map((edge) => {
        if (!edge.label) return null;
        const from = nodeMap.get(edge.from);
        const to = nodeMap.get(edge.to);
        if (!from || !to) return null;
        const geom = computeEdgeGeometry(from, to, size.width, size.height, edge.curve);
        const variant = edge.variant ?? 'request';

        return (
          <div
            key={`label-${edge.id}`}
            style={{
              position: 'absolute',
              left: geom.mx,
              top: geom.my,
              transform: 'translate(-50%, -50%)',
              padding: '2px 7px',
              borderRadius: 6,
              fontSize: 10.5,
              fontWeight: 600,
              background: 'var(--vt-surface)',
              color: edge.active ? VARIANT_COLORS[variant] : 'var(--vt-text-muted)',
              border: `1px solid ${edge.active ? VARIANT_COLORS[variant] : 'var(--vt-border-strong)'}`,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            {edge.label}
          </div>
        );
      })}

      {/* Animated Traveling Packet Pill */}
      {activePacket && packetGeom && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          <motion.div
            key={`${activePacket.edgeId}-${activePacket.label}`}
            initial={{ left: packetGeom.sx, top: packetGeom.sy, opacity: 0 }}
            animate={{
              left: [packetGeom.sx, packetGeom.mx, packetGeom.ex],
              top: [packetGeom.sy, packetGeom.my, packetGeom.ey],
              opacity: [0.3, 1, 0.3],
            }}
            transition={{ duration: 1.35, repeat: Infinity, repeatDelay: 0.2, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              transform: 'translate(-50%, -50%)',
              padding: '3px 9px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              background: VARIANT_COLORS[activePacket.variant],
              color: '#020617',
              boxShadow: `0 0 14px ${VARIANT_COLORS[activePacket.variant]}`,
              whiteSpace: 'nowrap',
            }}
          >
            {activePacket.label}
          </motion.div>
        </div>
      )}

      {/* 2D Node Cards (outer wrapper centers; inner motion.div animates scale) */}
      {nodes.map((node) => {
        const status = node.status ?? 'idle';
        const style = NODE_STYLES[status];
        const Icon = node.icon;

        return (
          <div
            key={node.id}
            style={{
              position: 'absolute',
              left: `${node.x}%`,
              top: `${node.y}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: 5,
            }}
          >
            <motion.div
              animate={{ scale: status === 'active' ? 1.05 : 1, borderColor: style.border }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              style={{
                position: 'relative',
                width: 148,
                padding: '10px 10px',
                borderRadius: 12,
                background: style.bg,
                border: `2px solid ${style.border}`,
                boxShadow: style.glow,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: 4,
              }}
            >
              {node.badge && (
                <span
                  style={{
                    position: 'absolute',
                    top: -9,
                    right: 8,
                    fontSize: 9.5,
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: 6,
                    background: '#a78bfa',
                    color: '#020617',
                  }}
                >
                  {node.badge}
                </span>
              )}
              <Icon size={20} color={style.icon} />
              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--vt-text)', lineHeight: 1.2 }}>{t(node.label)}</div>
              {node.sublabel && <div style={{ fontSize: 10.5, color: 'var(--vt-text-muted)', lineHeight: 1.2 }}>{t(node.sublabel)}</div>}
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
