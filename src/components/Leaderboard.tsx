import { motion } from 'motion/react';
import { Award, Medal, Trophy } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Text } from '@astryxdesign/core/Text';
import type { TriviaPlayer } from '../lib/types';
import { PlayerAvatarIcon } from './PlayerAvatarIcon';

interface LeaderboardProps {
  players: TriviaPlayer[];
  maxRows?: number;
  highlightPlayerId?: string;
}

function RankIndicator({ index }: { index: number }) {
  if (index === 0) {
    return <Trophy size={20} color="#FFD166" strokeWidth={2.4} />;
  }
  if (index === 1) {
    return <Medal size={20} color="#E2E8F0" strokeWidth={2.4} />;
  }
  if (index === 2) {
    return <Award size={20} color="#E6A15C" strokeWidth={2.4} />;
  }
  return (
    <span className="tabular-nums" style={{ fontWeight: 800, fontSize: '0.98rem', color: 'rgba(255, 255, 255, 0.72)' }}>
      {index + 1}.
    </span>
  );
}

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
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.36, delay: Math.min(idx * 0.04, 0.3) }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '10px 14px',
              borderRadius: 16,
              background: isHighlighted
                ? 'rgba(31, 138, 91, 0.36)'
                : 'rgba(255, 255, 255, 0.09)',
              border: isHighlighted
                ? '2px solid #FFD166'
                : '1px solid rgba(255, 255, 255, 0.16)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span
                style={{
                  width: 28,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <RankIndicator index={idx} />
              </span>
              <PlayerAvatarIcon avatar={player.avatar} size={34} />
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
                  fontSize: '1.08rem',
                  color: '#FFD166',
                  minWidth: 78,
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
