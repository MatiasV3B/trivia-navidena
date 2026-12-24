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
        padding: '60px 36px 96px',
        position: 'relative',
        zIndex: 1,
      }}
    >
      <motion.div
        key={questionIndex}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', bounce: 0.12, duration: 0.44 }}
        className="glass-card"
        style={{
          padding: '40px 48px',
          width: '100%',
          maxWidth: photo ? 1120 : 960,
          display: 'grid',
          gridTemplateColumns: photo ? 'minmax(230px, 330px) 1fr' : '1fr',
          alignItems: 'center',
          gap: photo ? 44 : 22,
        }}
      >
        {photo && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 210, damping: 18, delay: 0.05 }}
            className="gold-glow"
            style={{
              width: 'clamp(230px, 24vw, 330px)',
              height: 'clamp(280px, 38vh, 410px)',
              borderRadius: 26,
              padding: 4,
              background: 'linear-gradient(145deg, #FFD166, #D4AF37)',
              justifySelf: 'center',
            }}
          >
            <img
              src={photo}
              alt={question?.persona ?? ''}
              loading="eager"
              decoding="sync"
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 22,
                objectFit: 'cover',
                objectPosition: 'center 20%',
                display: 'block',
              }}
            />
          </motion.div>
        )}

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: photo ? 'flex-start' : 'center',
            textAlign: photo ? 'left' : 'center',
            gap: 20,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: photo ? 'flex-start' : 'center',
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

          <Heading
            level={1}
            justify={photo ? 'start' : 'center'}
            className="display-title"
            style={{
              fontSize: 'clamp(2.1rem, 3.8vw, 3.4rem)',
              maxWidth: 720,
            }}
          >
            {question?.pregunta ?? 'Preparando pregunta...'}
          </Heading>

          <div style={{ width: '100%', maxWidth: 440, marginTop: 4 }}>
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
                  initial={{ opacity: 0.45, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                  className="tabular-nums"
                  style={{ display: 'inline-block', color: '#FFD166', fontWeight: 900, fontSize: '1.45rem' }}
                >
                  {sec}s
                </motion.span>
              </Text>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
