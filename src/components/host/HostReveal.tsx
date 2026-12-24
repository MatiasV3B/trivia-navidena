import { motion } from 'motion/react';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Badge } from '@astryxdesign/core/Badge';
import { ArrowRight, CheckCircle2, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { KAHOOT_OPTIONS } from '../../lib/constants';
import { getPersonPhoto } from '../../lib/personPhotos';
import type { PublicQuestion, TriviaPlayer } from '../../lib/types';
import { KahootShape } from '../KahootShape';
import { Leaderboard } from '../Leaderboard';

interface HostRevealProps {
  question: PublicQuestion;
  questionIndex: number;
  totalQuestions: number;
  correctOption: number;
  voteCounts: [number, number, number, number];
  sortedPlayers: TriviaPlayer[];
  muted: boolean;
  onToggleMute: () => void;
  onNext: () => void;
  onRequestReset: () => void;
}

export function HostReveal({
  question,
  questionIndex,
  totalQuestions,
  correctOption,
  voteCounts,
  sortedPlayers,
  muted,
  onToggleMute,
  onNext,
  onRequestReset,
}: HostRevealProps) {
  const isLast = questionIndex + 1 >= totalQuestions;
  const maxVotes = Math.max(1, ...voteCounts);
  const photo = getPersonPhoto(question.persona);

  return (
    <div
      style={{
        minHeight: '100dvh',
        padding: '58px 36px 96px',
        maxWidth: 1360,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          {photo && (
            <img
              src={photo}
              alt={question.persona}
              loading="eager"
              decoding="sync"
              style={{
                width: 72,
                height: 72,
                borderRadius: 16,
                objectFit: 'cover',
                objectPosition: 'center 20%',
                border: '2.5px solid #FFD166',
                flexShrink: 0,
                display: 'block',
              }}
            />
          )}
          <Badge label={`Pregunta ${questionIndex + 1} de ${totalQuestions}`} variant="neutral" />
          <Heading level={3} maxLines={1}>
            {question.pregunta}
          </Heading>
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
          <Button
            variant="ghost"
            size="sm"
            icon={<RotateCcw size={16} />}
            label="Reiniciar"
            onClick={onRequestReset}
          />
          <Button
            variant="primary"
            size="lg"
            icon={isLast ? <Trophy size={18} /> : <ArrowRight size={18} />}
            label={isLast ? 'Ver Podio Final' : 'Siguiente Pregunta'}
            onClick={onNext}
          />
        </div>
      </div>

      {/* Content */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
          alignItems: 'start',
          flex: 1,
        }}
      >
        {/* Votes & Correct Answer */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', bounce: 0.12, duration: 0.4 }}
          className="glass-card"
          style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <Heading level={2}>Respuesta Correcta y Votos</Heading>
          {KAHOOT_OPTIONS.map((opt, idx) => {
            const isCorrect = opt.index === correctOption;
            const votes = voteCounts[idx] ?? 0;
            const pct = Math.round((votes / maxVotes) * 100);
            return (
              <motion.div
                key={opt.index}
                initial={isCorrect ? { scale: 0.92 } : undefined}
                animate={isCorrect ? { scale: [0.95, 1.03, 1] } : undefined}
                transition={{ type: 'spring', stiffness: 240, damping: 14 }}
                className={isCorrect ? 'gold-glow' : undefined}
                style={{
                  padding: '14px 16px',
                  borderRadius: 16,
                  background: isCorrect ? 'rgba(31, 138, 91, 0.36)' : 'rgba(255, 255, 255, 0.08)',
                  border: isCorrect ? '2.5px solid #FFD166' : '1px solid rgba(255, 255, 255, 0.14)',
                  opacity: isCorrect ? 1 : 0.78,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ color: opt.color, display: 'inline-flex' }}>
                      <KahootShape shape={opt.shape} size={22} />
                    </span>
                    <Text weight={isCorrect ? 'bold' : 'medium'} size="lg">
                      {question.opciones[idx]}
                    </Text>
                    {isCorrect && <CheckCircle2 size={20} color="#FFD166" />}
                  </div>
                  <span className="tabular-nums" style={{ fontWeight: 800, color: '#FFFFFF' }}>
                    {votes} {votes === 1 ? 'voto' : 'votos'}
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 8,
                    height: 8,
                    borderRadius: 999,
                    background: 'rgba(255, 255, 255, 0.14)',
                    overflow: 'hidden',
                  }}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ type: 'spring', bounce: 0, duration: 0.55 }}
                    style={{
                      height: '100%',
                      background: opt.color,
                      borderRadius: 999,
                    }}
                  />
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Live Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', bounce: 0.12, duration: 0.4, delay: 0.08 }}
          className="glass-card"
          style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Trophy size={22} color="#C99700" />
            <Heading level={2}>Tabla de Posiciones</Heading>
          </div>
          <Leaderboard players={sortedPlayers} maxRows={8} />
        </motion.div>
      </div>
    </div>
  );
}
