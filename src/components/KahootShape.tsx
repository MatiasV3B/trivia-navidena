import type { KahootShapeType } from '../lib/types';

interface KahootShapeProps {
  shape: KahootShapeType;
  size?: number;
}

export function KahootShape({ shape, size = 28 }: KahootShapeProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      {shape === 'triangle' && <polygon points="16,4 29,27 3,27" />}
      {shape === 'diamond' && <polygon points="16,3 29,16 16,29 3,16" />}
      {shape === 'circle' && <circle cx="16" cy="16" r="12.5" />}
      {shape === 'square' && <rect x="4.5" y="4.5" width="23" height="23" rx="3" />}
    </svg>
  );
}
