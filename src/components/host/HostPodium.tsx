import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Award, Crown, Medal, RotateCcw, Trophy } from 'lucide-react';
import { PODIUM_PRIZES } from '../../lib/constants';
import type { TriviaPlayer } from '../../lib/types';
import { ConfettiCanvas } from '../ConfettiCanvas';
import { Leaderboard } from '../Leaderboard';
import { PlayerAvatarIcon } from '../PlayerAvatarIcon';

interface HostPodiumProps {
  sortedPlayers: TriviaPlayer[];
  onRequestReset: () => void;
}

export function HostPodium({ sortedPlayers, onRequestReset }: HostPodiumProps) {
  const [showFullTable, setShowFullTable] = useState(false);
  const first = sortedPlayers[0];
  const second = sortedPlayers[1];
  const third = sortedPlayers[2];

  return (
    <div
      style={{
        minHeight: '100dvh',
        padding: '58px 36px 96px',
        maxWidth: 1280,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        position: 'relative',
        zIndex: 1,
      }}
    >
      <ConfettiCanvas />

      <div
        className="glass-bar"
        style={{
          borderRadius: 22,
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          position: 'relative',
          zIndex: 6,
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="icon-badge">
            <Trophy size={26} color="#FFD166" strokeWidth={2.2} />
          </span>
          <div>
            <Heading level={1} className="display-title">
              PODIO FINAL — TRIVIA NAVIDEÑA
            </Heading>
            <Text size="lg" color="secondary">
              Familia Vergara Castaño
            </Text>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button
            variant="secondary"
            label={showFullTable ? 'Ver Podio' : 'Ver Tabla Completa'}
            onClick={() => setShowFullTable((v) => !v)}
          />
          <Button
            variant="primary"
            icon={<RotateCcw size={16} />}
            label="Reiniciar Juego"
            onClick={onRequestReset}
          />
        </div>
      </div>

      {showFullTable ? (
        <div className="glass-card" style={{ padding: 28, position: 'relative', zIndex: 6 }}>
          <Leaderboard players={sortedPlayers} maxRows={20} />
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 20,
            alignItems: 'end',
            flex: 1,
            position: 'relative',
            zIndex: 6,
            paddingBottom: 16,
          }}
        >
          {/* 2nd Place */}
          <motion.div
            initial={{ opacity: 0, y: 48 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0.22, delay: 0.25 }}
            className="glass-card"
            style={{
              padding: 24,
              textAlign: 'center',
              borderTop: '6px solid #AEB6BF',
              minHeight: 330,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <Medal size={34} color="#7A8691" strokeWidth={2.2} />
              <PlayerAvatarIcon avatar={second?.avatar ?? 'gift'} size={64} />
              <Heading level={2} justify="center">
                {second?.name ?? '—'}
              </Heading>
              <div className="tabular-nums" style={{ fontWeight: 800, color: '#FFD166', fontSize: '1.25rem' }}>
                {second ? `${second.score.toLocaleString('es-CO')} pts` : ''}
              </div>
            </div>
            <div style={{ marginTop: 14, padding: 12, borderRadius: 14, background: 'rgba(255, 255, 255, 0.08)' }}>
              <Text weight="bold" size="sm" as="div" justify="center">
                {PODIUM_PRIZES.second.title}
              </Text>
              <Text size="xsm" color="secondary" as="p" justify="center">
                {PODIUM_PRIZES.second.prize}
              </Text>
            </div>
          </motion.div>

          {/* 1st Place */}
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', bounce: 0.26, delay: 0.5 }}
            className="glass-card"
            style={{
              padding: 28,
              textAlign: 'center',
              borderTop: '8px solid #D4AF37',
              minHeight: 405,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 24px 60px -18px rgba(212, 175, 55, 0.45)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <Crown size={44} color="#C99700" strokeWidth={2.2} />
              <PlayerAvatarIcon avatar={first?.avatar ?? 'crown'} size={78} />
              <Heading level={1} justify="center">
                {first?.name ?? '—'}
              </Heading>
              <div className="tabular-nums" style={{ fontWeight: 900, color: '#FFD166', fontSize: '1.5rem' }}>
                {first ? `${first.score.toLocaleString('es-CO')} pts` : ''}
              </div>
            </div>
            <div style={{ marginTop: 16, padding: 14, borderRadius: 16, background: 'rgba(255, 209, 102, 0.16)', border: '1px solid rgba(255, 209, 102, 0.35)' }}>
              <Text weight="bold" size="base" as="div" justify="center">
                {PODIUM_PRIZES.first.title}
              </Text>
              <Text size="sm" color="secondary" as="p" justify="center">
                {PODIUM_PRIZES.first.prize}
              </Text>
            </div>
          </motion.div>

          {/* 3rd Place */}
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0.22, delay: 0.1 }}
            className="glass-card"
            style={{
              padding: 24,
              textAlign: 'center',
              borderTop: '6px solid #CD7F32',
              minHeight: 280,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <Award size={32} color="#B46E2E" strokeWidth={2.2} />
              <PlayerAvatarIcon avatar={third?.avatar ?? 'star'} size={58} />
              <Heading level={2} justify="center">
                {third?.name ?? '—'}
              </Heading>
              <div className="tabular-nums" style={{ fontWeight: 800, color: '#FFD166', fontSize: '1.2rem' }}>
                {third ? `${third.score.toLocaleString('es-CO')} pts` : ''}
              </div>
            </div>
            <div style={{ marginTop: 14, padding: 12, borderRadius: 14, background: 'rgba(255, 255, 255, 0.08)' }}>
              <Text weight="bold" size="sm" as="div" justify="center">
                {PODIUM_PRIZES.third.title}
              </Text>
              <Text size="xsm" color="secondary" as="p" justify="center">
                {PODIUM_PRIZES.third.prize}
              </Text>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
