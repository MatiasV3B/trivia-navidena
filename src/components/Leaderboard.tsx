import { motion } from 'motion/react';
import { Badge } from '@astryxdesign/core/Badge';
import { Text } from '@astryxdesign/core/Text';
import type { TriviaPlayer } from '../lib/types';

interface LeaderboardProps {
  players: TriviaPlayer[];
  maxRows?: number;
  highlightPlayerId?: string;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export function Leaderboard({ players, maxRows = 8, highlightPlayerId }: LeaderboardProps) {
  const visible = players.slice(0, maxRows);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
      {visible.map((player, idx) => {
        const isHighlighted = player.id === highlightPlayerId;
        return (
          <motion.div
            key={player.id}
            layout
            transition={{ type: 'spring', bounce: 0, duration: 0.38 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '12px 16px',
              borderRadius: 16,
              background: isHighlighted
                ? 'rgba(21, 93, 59, 0.14)'
                : 'rgba(255, 255, 255, 0.85)',
              border: isHighlighted
                ? '2px solid #155D3B'
                : '1px solid rgba(23, 35, 28, 0.08)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <span
                className="tabular-nums"
                style={{
                  width: 30,
                  textAlign: 'center',
                  fontWeight: 800,
                  fontSize: idx < 3 ? '1.35rem' : '1rem',
                  color: '#52635A',
                }}
              >
                {idx < 3 ? MEDALS[idx] : `${idx + 1}.`}
              </span>
              <span style={{ fontSize: '1.5rem' }}>{player.avatar}</span>
              <Text weight="semibold" size="lg" maxLines={1}>
                {player.name}
              </Text>
              {player.is_bot && <Badge label="Bot" variant="neutral" />}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
              {player.last_round_points > 0 && (
                <Badge label={`+${player.last_round_points}`} variant="success" />
              )}
              <span
                className="tabular-nums"
                style={{
                  fontWeight: 800,
                  fontSize: '1.15rem',
                  color: '#155D3B',
                  minWidth: 74,
                  textAlign: 'right',
                }}
              >
                {player.score.toLocaleString('es-CO')} pts
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
