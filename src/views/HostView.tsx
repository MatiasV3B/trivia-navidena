import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { HOST_PIN_STORAGE_KEY } from '../lib/constants';
import { computeRemainingMs, sortLeaderboard } from '../lib/scoring';
import { hostAction } from '../lib/supabase';
import { holidayAudio } from '../lib/audio';
import { useTriviaRealtime } from '../lib/useTriviaRealtime';
import { HostPinGate } from '../components/HostPinGate';
import { HostLobby } from '../components/host/HostLobby';
import { HostGetReady } from '../components/host/HostGetReady';
import { HostQuestion } from '../components/host/HostQuestion';
import { HostReveal } from '../components/host/HostReveal';
import { HostPodium } from '../components/host/HostPodium';
import { HostTvToolbar } from '../components/host/HostTvToolbar';

export function HostView() {
  const [pin, setPin] = useState<string | null>(() => sessionStorage.getItem(HOST_PIN_STORAGE_KEY));
  const [muted, setMuted] = useState(false);
  const [musicTrackTitle, setMusicTrackTitle] = useState(() => holidayAudio.getCurrentTrackTitle());
  const [resetOpen, setResetOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const { room, players, questions, serverOffsetMs, loading } = useTriviaRealtime();

  const lastTickSecRef = useRef<number | null>(null);
  const lastCountdownSecRef = useRef<number | null>(null);
  const autoAdvancedRef = useRef<string | null>(null);
  const prevPlayerCountRef = useRef<number>(0);

  const sortedPlayers = useMemo(() => sortLeaderboard(players), [players]);

  useEffect(() => {
    if (room?.phase === 'LOBBY' && players.length > prevPlayerCountRef.current && prevPlayerCountRef.current >= 0) {
      if (players.length > 0) {
        holidayAudio.playPlayerJoin();
      }
    }
    prevPlayerCountRef.current = players.length;
  }, [players.length, room?.phase]);

  useEffect(() => {
    holidayAudio.onTrackChange((title) => setMusicTrackTitle(title));
  }, []);

  // Auto-desbloquear música al primer toque/clic si el navegador bloqueó autoplay al recargar
  useEffect(() => {
    if (!pin || muted) return;
    const onFirstGesture = () => {
      holidayAudio.unlock();
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
    window.addEventListener('keydown', onFirstGesture, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, [pin, muted]);

  const handleUnlock = (verifiedPin: string) => {
    sessionStorage.setItem(HOST_PIN_STORAGE_KEY, verifiedPin);
    setPin(verifiedPin);
    holidayAudio.unlock();
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    holidayAudio.setMuted(next);
    if (!next) {
      holidayAudio.unlock();
    }
  };

  const handleNextTrack = () => {
    const title = holidayAudio.nextTrack();
    setMusicTrackTitle(title);
  };

  // Reloj de 100ms
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 100);
    return () => window.clearInterval(id);
  }, []);

  // Orquestación de cuenta regresiva, temporizador 20s, música y audio
  useEffect(() => {
    if (!pin || !room) return;
    const remainingMs = computeRemainingMs(room, nowMs + serverOffsetMs);

    if (room.phase === 'GET_READY') {
      holidayAudio.setDucked(false);
      const sec = Math.max(1, Math.ceil(remainingMs / 1000));
      if (sec <= 3 && lastCountdownSecRef.current !== sec) {
        lastCountdownSecRef.current = sec;
        holidayAudio.playCountdown(sec);
      }
      const key = `ready-${room.current_question_index}`;
      if (remainingMs <= 0 && autoAdvancedRef.current !== key) {
        autoAdvancedRef.current = key;
        void hostAction(pin, 'open_question');
      }
    } else if (room.phase === 'QUESTION') {
      const sec = Math.max(0, Math.ceil(remainingMs / 1000));
      holidayAudio.setDucked(sec <= 5);
      if (sec > 0 && lastTickSecRef.current !== sec) {
        lastTickSecRef.current = sec;
        holidayAudio.playTick(sec <= 5);
      }
      const key = `q-${room.current_question_index}`;
      if (remainingMs <= 0 && autoAdvancedRef.current !== key) {
        autoAdvancedRef.current = key;
        void hostAction(pin, 'reveal');
      }
    } else {
      holidayAudio.setDucked(false);
      lastTickSecRef.current = null;
      lastCountdownSecRef.current = null;
    }
  }, [pin, room, nowMs, serverOffsetMs]);

  // Audio al entrar a REVEAL o PODIUM
  useEffect(() => {
    if (!room) return;
    if (room.phase === 'REVEAL') {
      const anyCorrect = players.some((p) => p.last_round_correct === true);
      holidayAudio.playReveal(anyCorrect);
    } else if (room.phase === 'PODIUM') {
      holidayAudio.playPodiumFanfare();
    }
  }, [room?.phase, room?.current_question_index]);

  if (!pin) {
    return (
      <>
        <HostPinGate onUnlocked={handleUnlock} />
        <HostTvToolbar />
      </>
    );
  }

  if (loading && !room) {
    return (
      <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', position: 'relative', zIndex: 1 }}>
        <span className="loading-on-dark" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
          Cargando sala de TV...
        </span>
        <HostTvToolbar />
      </div>
    );
  }

  if (!room) return null;

  const remainingMs = computeRemainingMs(room, nowMs + serverOffsetMs);
  const currentQuestion = questions[room.current_question_index];
  const phaseKey =
    room.phase === 'LOBBY' || room.phase === 'PODIUM'
      ? room.phase
      : `${room.phase}-${room.current_question_index}`;

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={phaseKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
        >
          {room.phase === 'LOBBY' && (
            <HostLobby
              players={players}
              muted={muted}
              musicTrackTitle={musicTrackTitle}
              onToggleMute={handleToggleMute}
              onNextTrack={handleNextTrack}
              onStart={() => {
                holidayAudio.unlock();
                void hostAction(pin, 'start');
              }}
              onKickPlayer={(playerId) => void hostAction(pin, 'kick', { playerId })}
            />
          )}

          {room.phase === 'GET_READY' && (
            <HostGetReady
              question={currentQuestion}
              questionIndex={room.current_question_index}
              totalQuestions={questions.length || 24}
              remainingMs={remainingMs}
            />
          )}

          {(room.phase === 'QUESTION' || room.phase === 'PAUSED') && currentQuestion && (
            <HostQuestion
              phase={room.phase}
              question={currentQuestion}
              questionIndex={room.current_question_index}
              totalQuestions={questions.length || 24}
              remainingMs={remainingMs}
              answeredCount={room.answered_count}
              totalPlayers={players.length}
              muted={muted}
              onToggleMute={handleToggleMute}
              onPause={() => void hostAction(pin, 'pause')}
              onResume={() => void hostAction(pin, 'resume')}
              onRevealNow={() => void hostAction(pin, 'reveal')}
              onRequestReset={() => setResetOpen(true)}
            />
          )}

          {room.phase === 'REVEAL' && currentQuestion && (
            <HostReveal
              question={currentQuestion}
              questionIndex={room.current_question_index}
              totalQuestions={questions.length || 24}
              correctOption={room.revealed_correct_option ?? 1}
              voteCounts={room.vote_counts}
              sortedPlayers={sortedPlayers}
              muted={muted}
              onToggleMute={handleToggleMute}
              onNext={() => void hostAction(pin, 'next')}
              onRequestReset={() => setResetOpen(true)}
            />
          )}

          {room.phase === 'PODIUM' && (
            <HostPodium
              sortedPlayers={sortedPlayers}
              onRequestReset={() => setResetOpen(true)}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <AlertDialog
        isOpen={resetOpen}
        onOpenChange={setResetOpen}
        title="¿Reiniciar El Reto 24 del 24?"
        description="Se borrarán los puntajes actuales y el juego volverá al Lobby."
        actionLabel="Sí, reiniciar"
        cancelLabel="Cancelar"
        onAction={() => {
          setResetOpen(false);
          void hostAction(pin, 'reset', { clearPlayers: false });
        }}
      />

      <HostTvToolbar />
    </>
  );
}
