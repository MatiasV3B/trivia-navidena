import { motion } from 'motion/react';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Badge } from '@astryxdesign/core/Badge';
import { Pause, Play, RotateCcw, SkipForward, Sparkles, Users, Volume2, VolumeX } from 'lucide-react';
import { KAHOOT_OPTIONS } from '../../lib/constants';
import { getPersonPhoto } from '../../lib/personPhotos';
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
  const photo = getPersonPhoto(question.persona);

  return (
    <div
      style={{
        minHeight: '100dvh',
        padding: '58px 36px 96px',
        maxWidth: 1420,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 22,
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
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Badge label={`Pregunta ${questionIndex + 1} de ${totalQuestions}`} variant="neutral" />
          <Badge label={question.persona} variant="warning" icon={<Sparkles size={13} />} />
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
      <motion.div
        key={`qcard-${questionIndex}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="glass-card"
        style={{
          padding: '28px 36px',
          display: 'grid',
          gridTemplateColumns: photo ? 'auto 1fr auto' : '1fr auto',
          alignItems: 'center',
          gap: 32,
        }}
      >
        {photo && (
          <img
            src={photo}
            alt={question.persona}
            loading="eager"
            decoding="sync"
            className="gold-glow"
            style={{
              height: 220,
              maxWidth: 250,
              width: 'auto',
              borderRadius: 18,
              objectFit: 'contain',
              background: 'rgba(0, 0, 0, 0.25)',
              border: '3px solid #FFD166',
              display: 'block',
            }}
          />
        )}

        <div>
          <Heading level={1} className="display-title" style={{ fontSize: 'clamp(1.85rem, 3.1vw, 2.85rem)' }}>
            {question.pregunta}
          </Heading>
          <div style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 8, color: 'rgba(255, 255, 255, 0.78)' }}>
            <Users size={18} />
            <Text size="lg" color="secondary" weight="semibold">
              Respuestas recibidas:{' '}
              <motion.span
                key={answeredCount}
                initial={{ scale: 1.45 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 16 }}
                className="tabular-nums"
                style={{ display: 'inline-block', color: '#FFD166', fontWeight: 800 }}
              >
                {answeredCount} de {totalPlayers}
              </motion.span>
            </Text>
          </div>
        </div>

        <motion.div
          key={phase === 'PAUSED' ? 'paused' : remainingSec}
          initial={{ scale: isUrgent ? 1.18 : 1.07 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 340, damping: 18 }}
          className="tabular-nums"
          style={{
            width: 112,
            height: 112,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            fontSize: '2.65rem',
            fontWeight: 900,
            color: isUrgent ? '#FF5C77' : '#FFD166',
            background: isUrgent ? 'rgba(226, 27, 60, 0.24)' : 'rgba(255, 209, 102, 0.14)',
            border: `4px solid ${isUrgent ? '#FF5C77' : '#FFD166'}`,
          }}
        >
          {phase === 'PAUSED' ? <Pause size={38} /> : remainingSec}
        </motion.div>
      </motion.div>

      {/* 4 Options */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 18,
          flex: 1,
          minHeight: 230,
        }}
      >
        {KAHOOT_OPTIONS.map((opt, idx) => (
          <motion.div
            key={opt.index}
            initial={{ opacity: 0, x: idx % 2 === 0 ? -85 : 85, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 16, delay: idx * 0.06 }}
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
          </motion.div>
        ))}
      </div>
    </div>
  );
}
