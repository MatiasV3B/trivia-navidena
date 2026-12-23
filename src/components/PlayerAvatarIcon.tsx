import {
  Bell,
  CandyCane,
  Compass,
  Crown,
  Flame,
  Gift,
  Heart,
  Music,
  Snowflake,
  Sparkles,
  Star,
  TreePine,
} from 'lucide-react';
import type { ComponentType } from 'react';

interface AvatarDef {
  id: string;
  label: string;
  bg: string;
  fg: string;
  Icon: ComponentType<{ size?: number; strokeWidth?: number }>;
}

export const AVATAR_DEFS: readonly AvatarDef[] = [
  { id: 'tree', label: 'Pino', bg: '#155D3B', fg: '#FFF8E7', Icon: TreePine },
  { id: 'star', label: 'Estrella', bg: '#B88918', fg: '#FFFDF5', Icon: Star },
  { id: 'gift', label: 'Regalo', bg: '#C81634', fg: '#FFF8E7', Icon: Gift },
  { id: 'snowflake', label: 'Nieve', bg: '#1A5276', fg: '#F0F9FF', Icon: Snowflake },
  { id: 'bell', label: 'Campana', bg: '#8C6218', fg: '#FFF8E7', Icon: Bell },
  { id: 'sparkles', label: 'Destello', bg: '#0E452B', fg: '#FFE082', Icon: Sparkles },
  { id: 'crown', label: 'Corona', bg: '#A67C00', fg: '#FFFDF5', Icon: Crown },
  { id: 'candy', label: 'Bastón', bg: '#9E1B32', fg: '#FFF8E7', Icon: CandyCane },
  { id: 'heart', label: 'Corazón', bg: '#B02A37', fg: '#FFF5F5', Icon: Heart },
  { id: 'flame', label: 'Vela', bg: '#C25918', fg: '#FFF8EB', Icon: Flame },
  { id: 'music', label: 'Villancico', bg: '#1F5E48', fg: '#F6F4EE', Icon: Music },
  { id: 'compass', label: 'Norte', bg: '#2C4A52', fg: '#F2F9F8', Icon: Compass },
] as const;

const AVATAR_BY_ID = new Map(AVATAR_DEFS.map((a) => [a.id, a]));

interface PlayerAvatarIconProps {
  avatar: string;
  size?: number;
}

export function PlayerAvatarIcon({ avatar, size = 36 }: PlayerAvatarIconProps) {
  const def = AVATAR_BY_ID.get(avatar);
  if (!def) {
    // Fallback elegante si un jugador ya tenía un emoji previo guardado en BD
    return (
      <span
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: 'rgba(21, 93, 59, 0.12)',
          border: '1px solid rgba(212, 175, 55, 0.45)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: Math.round(size * 0.56),
          flexShrink: 0,
        }}
      >
        {avatar}
      </span>
    );
  }

  const { Icon, bg, fg } = def;
  return (
    <span
      title={def.label}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `linear-gradient(145deg, ${bg}, ${bg}dd)`,
        color: fg,
        border: '1.5px solid rgba(255, 255, 255, 0.65)',
        boxShadow: '0 4px 10px -4px rgba(0, 0, 0, 0.35)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon size={Math.round(size * 0.52)} strokeWidth={2.2} />
    </span>
  );
}
