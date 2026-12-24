import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Award, Crown, Medal, RotateCcw, Sparkles, Trophy } from 'lucide-react';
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
  const [burstTrigger, setBurstTrigger] = useState(0);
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
        gap: 20,
        position: 'relative',
        zIndex: 1,
      }}
    >
      <ConfettiCanvas burstTrigger={burstTrigger} withFireworks withSound />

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
              PODIO FINAL — EL RETO 24 DEL 24
            </Heading>
            <Text size="lg" color="secondary">
              Familia Vergara Castaño
            </Text>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Button
            variant="secondary"
            icon={<Sparkles size={16} />}
            label="Fuegos Artificiales"
            onClick={() => setBurstTrigger((n) => n + 1)}
          />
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

      {/* Trofeo Dorado Protagonista Animado */}
      {!showFullTable && (
        <div
          style={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: 112,
            zIndex: 6,
          }}
        >
          <div className="sunburst-rays" />
          <motion.div
            initial={{ scale: 0, rotate: -30, y: 40 }}
            animate={{ scale: [0, 1.28, 1], rotate: 0, y: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 12, delay: 0.15 }}
          >
            <motion.div
              animate={{ y: [0, -10, 0], rotate: [-5, 5, -5] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                width: 88,
                height: 88,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 30%, #FFF3B0, #FFD166 55%, #B88918 100%)',
                display: 'grid',
                placeItems: 'center',
                boxShadow: '0 0 36px rgba(255, 209, 102, 0.72), 0 12px 24px rgba(0,0,0,0.45)',
                border: '3px solid #FFF8E7',
              }}
            >
              <Trophy size={48} color="#4A2E00" strokeWidth={2.4} />
            </motion.div>
          </motion.div>
        </div>
      )}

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
            initial={{ opacity: 0, y: 90, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 210, damping: 13, delay: 0.65 }}
            className="glass-card"
            style={{
              padding: 24,
              textAlign: 'center',
              borderTop: '6px solid #AEB6BF',
              minHeight: 310,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <Medal size={34} color="#E2E8F0" strokeWidth={2.2} />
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
            initial={{ opacity: 0, y: 110, scale: 0.78 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 11, delay: 1.15 }}
            className="glass-card gold-glow"
            style={{
              padding: 28,
              textAlign: 'center',
              borderTop: '8px solid #FFD166',
              minHeight: 370,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Crown size={44} color="#FFD166" strokeWidth={2.2} />
              </motion.div>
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
            initial={{ opacity: 0, y: 80, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 210, damping: 13, delay: 0.25 }}
            className="glass-card"
            style={{
              padding: 24,
              textAlign: 'center',
              borderTop: '6px solid #CD7F32',
              minHeight: 265,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <Award size={32} color="#E6A15C" strokeWidth={2.2} />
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
