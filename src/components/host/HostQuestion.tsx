import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Badge } from '@astryxdesign/core/Badge';
import { Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { KAHOOT_OPTIONS } from '../../lib/constants';
import type { GamePhase, PublicQuestion } from '../../lib/types';
import { KahootShape } from '../KahootShape';

interface HostQuestionProps {
  phase: GamePhase;
  question: PublicQuestion;
  questionIndex: number;
  totalQuestions: number;
  remainingMs: number;
  answeredCount: number;
  totalPlayers: number;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onResume: () => void;
  onRevealNow: () => void;
  onRequestReset: () => void;
}

export function HostQuestion({
  phase,
  question,
  questionIndex,
  totalQuestions,
  remainingMs,
  answeredCount,
  totalPlayers,
  muted,
  onToggleMute,
  onPause,
  onResume,
  onRevealNow,
  onRequestReset,
}: HostQuestionProps) {
  const remainingSec = Math.ceil(remainingMs / 1000);
  const isUrgent = phase === 'QUESTION' && remainingSec <= 5;

  return (
    <div
      style={{
        minHeight: '100dvh',
        padding: '24px 36px',
        maxWidth: 1360,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 24,
        position: 'relative',
        zIndex: 1,
      }}
    >
      {/* Top Bar */}
      <div
        className="glass-bar"
        style={{
          borderRadius: 20,
          padding: '12px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Badge label={`Pregunta ${questionIndex + 1} de ${totalQuestions}`} variant="neutral" />
          <Badge label={`Sobre: ${question.persona}`} variant="warning" />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            variant="ghost"
            size="sm"
            isIconOnly
            label={muted ? 'Activar sonido' : 'Silenciar'}
            icon={muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            onClick={onToggleMute}
          />
          {phase === 'QUESTION' ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<Pause size={16} />}
              label="Pausa"
              onClick={onPause}
            />
          ) : (
            <Button
              variant="primary"
              size="sm"
              icon={<Play size={16} />}
              label="Reanudar"
              onClick={onResume}
            />
          )}
          <Button
            variant="secondary"
            size="sm"
            icon={<SkipForward size={16} />}
            label="Revelar"
            onClick={onRevealNow}
          />
          <Button
            variant="ghost"
            size="sm"
            icon={<RotateCcw size={16} />}
            label="Reiniciar"
            onClick={onRequestReset}
          />
        </div>
      </div>

      {/* Question + Timer */}
      <div
        className="glass-card"
        style={{
          padding: '36px 40px',
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          alignItems: 'center',
          gap: 32,
        }}
      >
        <div>
          <Heading level={1} className="display-title" style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.9rem)' }}>
            {question.pregunta}
          </Heading>
          <div style={{ marginTop: 14 }}>
            <Text size="lg" color="secondary" weight="semibold">
              Respuestas recibidas:{' '}
              <span className="tabular-nums" style={{ color: '#155D3B', fontWeight: 800 }}>
                {answeredCount} de {totalPlayers}
              </span>
            </Text>
          </div>
        </div>

        <div
          className="tabular-nums"
          style={{
            width: 120,
            height: 120,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            fontSize: '2.8rem',
            fontWeight: 900,
            color: isUrgent ? '#E21B3C' : '#155D3B',
            background: isUrgent ? 'rgba(226, 27, 60, 0.12)' : 'rgba(21, 93, 59, 0.1)',
            border: `4px solid ${isUrgent ? '#E21B3C' : '#155D3B'}`,
          }}
        >
          {phase === 'PAUSED' ? '⏸' : remainingSec}
        </div>
      </div>

      {/* 4 Options */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 18,
          flex: 1,
          minHeight: 240,
        }}
      >
        {KAHOOT_OPTIONS.map((opt, idx) => (
          <div
            key={opt.index}
            className="kahoot-btn"
            style={{
              backgroundColor: opt.color,
              padding: '24px 28px',
              cursor: 'default',
            }}
          >
            <KahootShape shape={opt.shape} size={36} />
            <span style={{ fontSize: 'clamp(1.2rem, 2vw, 1.65rem)', lineHeight: 1.2 }}>
              {question.opciones[idx]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
