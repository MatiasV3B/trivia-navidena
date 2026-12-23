import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { RotateCcw } from 'lucide-react';
import { PODIUM_PRIZES } from '../../lib/constants';
import type { TriviaPlayer } from '../../lib/types';
import { ConfettiCanvas } from '../ConfettiCanvas';
import { Leaderboard } from '../Leaderboard';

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
        padding: '28px 36px',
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

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 6 }}>
        <div>
          <Heading level={1} className="display-title">
            🏆 PODIO FINAL — TRIVIA NAVIDEÑA 🎄
          </Heading>
          <Text size="lg" color="secondary">
            Familia Vergara Castaño
          </Text>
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
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0.25, delay: 0.25 }}
            className="glass-card"
            style={{
              padding: 24,
              textAlign: 'center',
              borderTop: '6px solid #C0C0C0',
              minHeight: 330,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: '3rem' }}>{PODIUM_PRIZES.second.medal}</div>
              <div style={{ fontSize: '3rem', margin: '6px 0' }}>{second?.avatar ?? '🧝'}</div>
              <Heading level={2} justify="center">
                {second?.name ?? '—'}
              </Heading>
              <div className="tabular-nums" style={{ fontWeight: 800, color: '#155D3B', fontSize: '1.25rem', marginTop: 4 }}>
                {second ? `${second.score.toLocaleString('es-CO')} pts` : ''}
              </div>
            </div>
            <div style={{ marginTop: 14, padding: 12, borderRadius: 14, background: 'rgba(21,93,59,0.08)' }}>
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
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0.3, delay: 0.5 }}
            className="glass-card"
            style={{
              padding: 28,
              textAlign: 'center',
              borderTop: '8px solid #D4AF37',
              minHeight: 400,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 24px 60px -20px rgba(212, 175, 55, 0.45)',
            }}
          >
            <div>
              <div style={{ fontSize: '3.8rem' }}>{PODIUM_PRIZES.first.medal}</div>
              <div style={{ fontSize: '3.8rem', margin: '8px 0' }}>{first?.avatar ?? '👑'}</div>
              <Heading level={1} justify="center">
                {first?.name ?? '—'}
              </Heading>
              <div className="tabular-nums" style={{ fontWeight: 900, color: '#155D3B', fontSize: '1.5rem', marginTop: 6 }}>
                {first ? `${first.score.toLocaleString('es-CO')} pts` : ''}
              </div>
            </div>
            <div style={{ marginTop: 16, padding: 14, borderRadius: 16, background: 'rgba(212, 175, 55, 0.16)' }}>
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
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0.25, delay: 0.1 }}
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
            <div>
              <div style={{ fontSize: '2.8rem' }}>{PODIUM_PRIZES.third.medal}</div>
              <div style={{ fontSize: '2.8rem', margin: '6px 0' }}>{third?.avatar ?? '⭐'}</div>
              <Heading level={2} justify="center">
                {third?.name ?? '—'}
              </Heading>
              <div className="tabular-nums" style={{ fontWeight: 800, color: '#155D3B', fontSize: '1.2rem', marginTop: 4 }}>
                {third ? `${third.score.toLocaleString('es-CO')} pts` : ''}
              </div>
            </div>
            <div style={{ marginTop: 14, padding: 12, borderRadius: 14, background: 'rgba(23,35,28,0.05)' }}>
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
