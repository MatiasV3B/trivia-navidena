import { motion } from 'motion/react';
import { Badge } from '@astryxdesign/core/Badge';
import { Heading } from '@astryxdesign/core/Heading';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Text } from '@astryxdesign/core/Text';
import { GET_READY_DURATION_MS } from '../../lib/constants';
import type { PublicQuestion } from '../../lib/types';

interface HostGetReadyProps {
  question?: PublicQuestion;
  questionIndex: number;
  totalQuestions: number;
  remainingMs: number;
}

export function HostGetReady({
  question,
  questionIndex,
  totalQuestions,
  remainingMs,
}: HostGetReadyProps) {
  const sec = Math.max(1, Math.ceil(remainingMs / 1000));
  const progressValue = Math.min(GET_READY_DURATION_MS, Math.max(0, GET_READY_DURATION_MS - remainingMs));

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        padding: '32px 40px',
        position: 'relative',
        zIndex: 1,
      }}
    >
      <motion.div
        key={questionIndex}
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', bounce: 0.12, duration: 0.45 }}
        className="glass-card"
        style={{
          padding: '48px 56px',
          textAlign: 'center',
          width: '100%',
          maxWidth: 1020,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <Badge label={`Pregunta ${questionIndex + 1} de ${totalQuestions}`} variant="neutral" />
          <Badge label={`✨ ${question?.persona ?? 'Familia Vergara Castaño'}`} variant="warning" />
        </div>

        <Heading
          level={1}
          justify="center"
          className="display-title"
          style={{
            fontSize: 'clamp(2.2rem, 4.2vw, 3.8rem)',
            maxWidth: 900,
          }}
        >
          {question?.pregunta ?? 'Preparando pregunta...'}
        </Heading>

        <div style={{ width: '100%', maxWidth: 460, marginTop: 8 }}>
          <ProgressBar
            label="Tiempo para ver las opciones"
            isLabelHidden
            value={progressValue}
            max={GET_READY_DURATION_MS}
            variant="accent"
          />
          <div style={{ marginTop: 12 }}>
            <Text size="lg" color="secondary" weight="semibold">
              Opciones en{' '}
              <span className="tabular-nums" style={{ color: '#155D3B', fontWeight: 900, fontSize: '1.35rem' }}>
                {sec}s
              </span>
              ...
            </Text>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
