import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import QRCode from 'qrcode';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Badge } from '@astryxdesign/core/Badge';
import {
  Music,
  Play,
  QrCode,
  SkipForward,
  TreePine,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { TriviaPlayer } from '../../lib/types';
import { PlayerAvatarIcon } from '../PlayerAvatarIcon';

interface HostLobbyProps {
  players: TriviaPlayer[];
  muted: boolean;
  musicTrackTitle: string;
  onToggleMute: () => void;
  onNextTrack: () => void;
  onStart: () => void;
  onKickPlayer: (playerId: string) => void;
}

export function HostLobby({
  players,
  muted,
  musicTrackTitle,
  onToggleMute,
  onNextTrack,
  onStart,
  onKickPlayer,
}: HostLobbyProps) {
  const joinUrl = `${window.location.origin}/join`;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    void QRCode.toCanvas(canvasRef.current, joinUrl, {
      width: 268,
      margin: 2,
      color: {
        dark: '#13241B',
        light: '#FFFFFF',
      },
    });
  }, [joinUrl]);

  return (
    <div
      style={{
        minHeight: '100dvh',
        padding: '28px 36px 40px',
        maxWidth: 1320,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        position: 'relative',
        zIndex: 1,
      }}
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', bounce: 0.12, duration: 0.5 }}
        className="glass-bar"
        style={{
          borderRadius: 22,
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="icon-badge">
            <TreePine size={26} strokeWidth={2.2} />
          </span>
          <div>
            <Heading level={1} className="display-title" style={{ fontSize: 'clamp(1.35rem, 2.4vw, 2rem)' }}>
              TRIVIA NAVIDEÑA VERGARA CASTAÑO
            </Heading>
            <Text color="secondary" size="base">
              Escanea el código QR con tu celular para unirte a la partida
            </Text>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            variant="ghost"
            size="sm"
            label={muted ? 'Activar música' : musicTrackTitle}
            icon={muted ? <VolumeX size={18} /> : <Music size={16} />}
            onClick={onToggleMute}
          />
          {!muted && (
            <Button
              variant="ghost"
              size="sm"
              isIconOnly
              label="Cambiar canción"
              icon={<SkipForward size={16} />}
              onClick={onNextTrack}
            />
          )}
          <Button
            variant="primary"
            size="lg"
            label={`Iniciar Juego (${players.length})`}
            icon={<Play size={18} />}
            isDisabled={players.length === 0}
            onClick={onStart}
          />
        </div>
      </motion.div>

      {/* Main Grid */}
      <div
        className="host-lobby-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(300px, 360px) 1fr',
          gap: 24,
          alignItems: 'stretch',
          flex: 1,
        }}
      >
        {/* QR Panel (solo link automático) */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.14, duration: 0.55, delay: 0.12 }}
          className="glass-card"
          style={{
            padding: 26,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#155D3B', fontWeight: 700 }}>
            <QrCode size={18} />
            <span>Escanea para entrar</span>
          </div>

          <div
            style={{
              background: '#ffffff',
              padding: 12,
              borderRadius: 22,
              border: '1px solid rgba(212, 175, 55, 0.4)',
              boxShadow: '0 14px 30px -12px rgba(11, 46, 31, 0.25)',
            }}
          >
            <canvas ref={canvasRef} />
          </div>

          <div style={{ width: '100%' }}>
            <Text size="xsm" color="secondary" weight="semibold" as="div">
              O entra desde tu navegador en:
            </Text>
            <div
              style={{
                marginTop: 6,
                padding: '10px 14px',
                borderRadius: 14,
                background: 'rgba(21, 93, 59, 0.08)',
                border: '1px solid rgba(21, 93, 59, 0.14)',
                fontWeight: 700,
                fontSize: '0.9rem',
                wordBreak: 'break-all',
                color: '#155D3B',
              }}
            >
              {joinUrl}
            </div>
          </div>
        </motion.div>

        {/* Players Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.14, duration: 0.55, delay: 0.2 }}
          className="glass-card"
          style={{
            padding: 26,
            minHeight: 400,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Users size={22} color="#155D3B" />
              <Heading level={2}>
                Jugadores en Sala ({players.length})
              </Heading>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Badge
                label={players.length === 0 ? 'Esperando...' : 'Listos para jugar'}
                variant={players.length > 0 ? 'success' : 'neutral'}
              />
              {!muted ? (
                <Volume2 size={16} color="#155D3B" aria-hidden="true" />
              ) : (
                <VolumeX size={16} color="#88968E" aria-hidden="true" />
              )}
            </div>
          </div>

          {players.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                padding: '48px 20px',
                textAlign: 'center',
                borderRadius: 18,
                border: '1.5px dashed rgba(21, 93, 59, 0.2)',
                background: 'rgba(21, 93, 59, 0.03)',
              }}
            >
              <span className="icon-badge icon-badge-soft">
                <Users size={24} />
              </span>
              <Text size="lg" weight="semibold">
                La sala está abierta
              </Text>
              <Text size="sm" color="secondary" as="p" justify="center">
                A medida que la familia escanee el código QR aparecerán aquí al instante.
              </Text>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
                gap: 12,
              }}
            >
              {players.map((p, idx) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, scale: 0.88, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', bounce: 0.22, duration: 0.4, delay: Math.min(idx * 0.03, 0.2) }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '10px 12px',
                    borderRadius: 16,
                    background: 'rgba(255, 255, 255, 0.94)',
                    border: '1px solid rgba(21, 93, 59, 0.12)',
                    boxShadow: '0 4px 12px -6px rgba(0, 0, 0, 0.12)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <PlayerAvatarIcon avatar={p.avatar} size={34} />
                    <Text weight="semibold" maxLines={1}>
                      {p.name}
                    </Text>
                  </div>
                  <button
                    type="button"
                    title="Expulsar jugador"
                    aria-label={`Expulsar a ${p.name}`}
                    onClick={() => onKickPlayer(p.id)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#88968E',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 4,
                      borderRadius: 8,
                    }}
                  >
                    <X size={16} />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
