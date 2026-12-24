import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Heading } from '@astryxdesign/core/Heading';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Text } from '@astryxdesign/core/Text';
import { GET_READY_DURATION_MS } from '../../lib/constants';
import { getPersonPhoto } from '../../lib/personPhotos';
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
  const photo = getPersonPhoto(question?.persona);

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
        initial={{ opacity: 0, y: 22, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', bounce: 0.14, duration: 0.46 }}
        className="glass-card"
        style={{
          padding: '48px 56px',
          textAlign: 'center',
          width: '100%',
          maxWidth: 1020,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <Badge label={`Pregunta ${questionIndex + 1} de ${totalQuestions}`} variant="neutral" />
          <Badge
            label={question?.persona ?? 'Familia'}
            variant="warning"
            icon={<Sparkles size={13} />}
          />
        </div>

        {photo && (
          <motion.div
            initial={{ scale: 0.45, opacity: 0, rotate: -6 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.06 }}
            className="gold-glow"
            style={{
              width: 176,
              height: 176,
              borderRadius: '50%',
              padding: 4,
              background: 'linear-gradient(145deg, #FFD166, #D4AF37)',
            }}
          >
            <img
              src={photo}
              alt={question?.persona ?? ''}
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                objectFit: 'cover',
                objectPosition: 'center 22%',
                display: 'block',
              }}
            />
          </motion.div>
        )}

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

        <div style={{ width: '100%', maxWidth: 460, marginTop: 6 }}>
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
              <motion.span
                key={sec}
                initial={{ scale: 1.7, opacity: 0.4 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                className="tabular-nums"
                style={{ display: 'inline-block', color: '#FFD166', fontWeight: 900, fontSize: '1.45rem' }}
              >
                {sec}s
              </motion.span>
            </Text>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
