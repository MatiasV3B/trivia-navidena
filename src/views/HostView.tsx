import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { HOST_PIN_STORAGE_KEY } from '../lib/constants';
import { computeRemainingMs, sortLeaderboard } from '../lib/scoring';
import { hostAction } from '../lib/supabase';
import { holidayAudio } from '../lib/audio';
import { useTriviaRealtime } from '../lib/useTriviaRealtime';
import { HostPinGate } from '../components/HostPinGate';
import { HostLobby } from '../components/host/HostLobby';
import { HostQuestion } from '../components/host/HostQuestion';
import { HostReveal } from '../components/host/HostReveal';
import { HostPodium } from '../components/host/HostPodium';

export function HostView() {
  const [pin, setPin] = useState<string | null>(() => sessionStorage.getItem(HOST_PIN_STORAGE_KEY));
  const [muted, setMuted] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const { room, players, questions, serverOffsetMs, loading } = useTriviaRealtime();

  const lastTickSecRef = useRef<number | null>(null);
  const lastCountdownSecRef = useRef<number | null>(null);
  const autoAdvancedRef = useRef<string | null>(null);
  const botTimersRef = useRef<number[]>([]);

  const sortedPlayers = useMemo(() => sortLeaderboard(players), [players]);

  const handleUnlock = (verifiedPin: string) => {
    sessionStorage.setItem(HOST_PIN_STORAGE_KEY, verifiedPin);
    setPin(verifiedPin);
    holidayAudio.unlock();
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    holidayAudio.setMuted(next);
  };

  // Reloj de 100ms
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 100);
    return () => window.clearInterval(id);
  }, []);

  // Orquestación de cuenta regresiva 3s, temporizador 20s y audio
  useEffect(() => {
    if (!pin || !room) return;
    const remainingMs = computeRemainingMs(room, nowMs + serverOffsetMs);

    if (room.phase === 'GET_READY') {
      const sec = Math.max(1, Math.ceil(remainingMs / 1000));
      if (lastCountdownSecRef.current !== sec) {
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

  // Respuestas simuladas de bots en QUESTION
  useEffect(() => {
    botTimersRef.current.forEach((t) => window.clearTimeout(t));
    botTimersRef.current = [];

    if (!pin || !room || room.phase !== 'QUESTION') return;
    const bots = players.filter((p) => p.is_bot);
    if (bots.length === 0) return;

    for (const bot of bots) {
      const delayMs = 1500 + Math.floor(Math.random() * 11_000);
      const timerId = window.setTimeout(() => {
        const choice = (1 + Math.floor(Math.random() * 4)) as 1 | 2 | 3 | 4;
        void hostAction(pin, 'bot_answer', { playerId: bot.id, choice });
      }, delayMs);
      botTimersRef.current.push(timerId);
    }

    return () => {
      botTimersRef.current.forEach((t) => window.clearTimeout(t));
      botTimersRef.current = [];
    };
  }, [pin, room?.phase, room?.current_question_index]);

  if (!pin) {
    return <HostPinGate onUnlocked={handleUnlock} />;
  }

  if (loading && !room) {
    return (
      <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
        <Text size="xl" color="secondary">
          Cargando sala de TV... 🎄
        </Text>
      </div>
    );
  }

  if (!room) return null;

  const remainingMs = computeRemainingMs(room, nowMs + serverOffsetMs);
  const currentQuestion = questions[room.current_question_index];

  return (
    <>
      {room.phase === 'LOBBY' && (
        <HostLobby
          players={players}
          muted={muted}
          onToggleMute={handleToggleMute}
          onStart={() => {
            holidayAudio.unlock();
            void hostAction(pin, 'start');
          }}
          onKickPlayer={(playerId) => void hostAction(pin, 'kick', { playerId })}
          onSpawnBots={() => void hostAction(pin, 'spawn_bots')}
          onClearBots={() => void hostAction(pin, 'clear_bots')}
        />
      )}

      {room.phase === 'GET_READY' && (
        <div
          style={{
            minHeight: '100dvh',
            display: 'grid',
            placeItems: 'center',
            padding: 32,
            position: 'relative',
            zIndex: 1,
          }}
        >
          <div className="glass-card" style={{ padding: '48px 64px', textAlign: 'center', maxWidth: 760 }}>
            <Text size="xl" color="secondary" weight="semibold">
              Pregunta {room.current_question_index + 1} de {questions.length || 24}
            </Text>
            <Heading level={1} justify="center" style={{ marginTop: 12, fontSize: '3rem' }}>
              Sobre: {currentQuestion?.persona ?? '...'}
            </Heading>
            <div
              className="tabular-nums"
              style={{ fontSize: '6rem', fontWeight: 900, color: '#155D3B', marginTop: 20 }}
            >
              {Math.max(1, Math.ceil(remainingMs / 1000))}
            </div>
          </div>
        </div>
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

      <AlertDialog
        isOpen={resetOpen}
        onOpenChange={setResetOpen}
        title="¿Reiniciar la Trivia Navideña?"
        description="Se borrarán los puntajes actuales y el juego volverá al Lobby."
        actionLabel="Sí, reiniciar"
        cancelLabel="Cancelar"
        onAction={() => {
          setResetOpen(false);
          void hostAction(pin, 'reset', { clearPlayers: false });
        }}
      />
    </>
  );
}
