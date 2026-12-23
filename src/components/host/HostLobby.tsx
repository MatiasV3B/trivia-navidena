import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Badge } from '@astryxdesign/core/Badge';
import { Volume2, VolumeX, Bot, Play, Trash2 } from 'lucide-react';
import type { TriviaPlayer } from '../../lib/types';

interface HostLobbyProps {
  players: TriviaPlayer[];
  muted: boolean;
  onToggleMute: () => void;
  onStart: () => void;
  onKickPlayer: (playerId: string) => void;
  onSpawnBots: () => void;
  onClearBots: () => void;
}

export function HostLobby({
  players,
  muted,
  onToggleMute,
  onStart,
  onKickPlayer,
  onSpawnBots,
  onClearBots,
}: HostLobbyProps) {
  const defaultJoinUrl = `${window.location.origin}/join`;
  const [urlMode, setUrlMode] = useState<'auto' | 'custom'>('auto');
  const [customUrl, setCustomUrl] = useState(defaultJoinUrl);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeQrUrl = urlMode === 'auto' ? defaultJoinUrl : customUrl.trim() || defaultJoinUrl;
  const hasBots = players.some((p) => p.is_bot);

  useEffect(() => {
    if (!canvasRef.current) return;
    void QRCode.toCanvas(canvasRef.current, activeQrUrl, {
      width: 280,
      margin: 2,
      color: {
        dark: '#17231C',
        light: '#FFFFFF',
      },
    });
  }, [activeQrUrl]);

  return (
    <div
      style={{
        minHeight: '100dvh',
        padding: '28px 36px',
        maxWidth: 1360,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        position: 'relative',
        zIndex: 1,
      }}
    >
      {/* Header */}
      <div
        className="glass-bar"
        style={{
          borderRadius: 20,
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <div>
          <Heading level={1} className="display-title">
            TRIVIA NAVIDEÑA VERGARA CASTAÑO 🎄
          </Heading>
          <Text color="secondary" size="lg">
            Escanea el código QR con tu celular para unirte
          </Text>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button
            variant="ghost"
            label={muted ? 'Activar sonido' : 'Silenciar'}
            icon={muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            onClick={onToggleMute}
          />
          <Button
            variant="primary"
            size="lg"
            label={`Iniciar Juego (${players.length})`}
            icon={<Play size={18} />}
            isDisabled={players.length === 0}
            onClick={onStart}
          />
        </div>
      </div>

      {/* Main Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 380px) 1fr',
          gap: 24,
          alignItems: 'start',
          flex: 1,
        }}
      >
        {/* QR Panel */}
        <div
          className="glass-card"
          style={{
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              padding: 12,
              borderRadius: 20,
              boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
            }}
          >
            <canvas ref={canvasRef} />
          </div>

          <div style={{ width: '100%' }}>
            <Text size="sm" color="secondary" weight="semibold" as="div">
              Link de entrada:
            </Text>
            <div
              style={{
                marginTop: 4,
                padding: '8px 12px',
                borderRadius: 12,
                background: 'rgba(21, 93, 59, 0.08)',
                fontWeight: 700,
                fontSize: '0.92rem',
                wordBreak: 'break-all',
                color: '#155D3B',
              }}
            >
              {activeQrUrl}
            </div>
          </div>

          <SegmentedControl
            label="Origen del enlace QR"
            value={urlMode}
            onChange={(v) => setUrlMode(v as 'auto' | 'custom')}
            size="sm"
          >
            <SegmentedControlItem value="auto" label="Link Automático" />
            <SegmentedControlItem value="custom" label="Link Personalizado" />
          </SegmentedControl>

          {urlMode === 'custom' && (
            <TextInput
              label="URL para el QR"
              value={customUrl}
              onChange={setCustomUrl}
              width="100%"
            />
          )}
        </div>

        {/* Players Panel */}
        <div
          className="glass-card"
          style={{
            padding: 24,
            minHeight: 420,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <Heading level={2}>
                Jugadores en Sala ({players.length})
              </Heading>
              <Badge
                label={players.length === 0 ? 'Esperando...' : 'Listos para jugar'}
                variant={players.length > 0 ? 'success' : 'neutral'}
              />
            </div>

            {players.length === 0 ? (
              <div style={{ padding: '48px 16px', textAlign: 'center' }}>
                <Text size="lg" color="secondary">
                  Aún no hay jugadores conectados. Escanea el QR desde tu celular o usa el modo de prueba abajo.
                </Text>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
                  gap: 12,
                }}
              >
                {players.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '10px 14px',
                      borderRadius: 16,
                      background: 'rgba(255, 255, 255, 0.9)',
                      border: '1px solid rgba(23, 35, 28, 0.08)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span style={{ fontSize: '1.5rem' }}>{p.avatar}</span>
                      <Text weight="semibold" maxLines={1}>
                        {p.name}
                      </Text>
                    </div>
                    <button
                      type="button"
                      title="Expulsar jugador"
                      onClick={() => onKickPlayer(p.id)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: '#88968E',
                        cursor: 'pointer',
                        fontSize: '1.1rem',
                        lineHeight: 1,
                        padding: 4,
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Discreet test mode */}
          <div
            style={{
              borderTop: '1px solid rgba(23, 35, 28, 0.08)',
              paddingTop: 14,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <Text size="sm" color="secondary">
              Modo de prueba rápida antes de la fiesta:
            </Text>
            <div style={{ display: 'flex', gap: 10 }}>
              <Button
                variant="secondary"
                size="sm"
                icon={<Bot size={16} />}
                label="Simular 6 jugadores"
                onClick={onSpawnBots}
              />
              {hasBots && (
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Trash2 size={16} />}
                  label="Quitar bots"
                  onClick={onClearBots}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
