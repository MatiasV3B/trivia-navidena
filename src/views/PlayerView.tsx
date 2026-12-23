import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import {
  CHRISTMAS_AVATARS,
  GET_READY_DURATION_MS,
  KAHOOT_OPTIONS,
  PLAYER_SESSION_KEY,
  PODIUM_PRIZES,
  QUESTION_DURATION_MS,
  SUGGESTED_NAMES,
} from '../lib/constants';
import { computeRemainingMs, formatSeconds, sortLeaderboard } from '../lib/scoring';
import { joinPlayer, sendHeartbeat, submitAnswer } from '../lib/supabase';
import { useTriviaRealtime } from '../lib/useTriviaRealtime';
import { KahootShape } from '../components/KahootShape';

interface StoredSession {
  id: string;
  name: string;
  avatar: string;
}

function readStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(PLAYER_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (parsed?.id && parsed?.name) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function PlayerView() {
  const { room, players, questions, serverOffsetMs, loading, error } = useTriviaRealtime();
  const [session, setSession] = useState<StoredSession | null>(() => readStoredSession());
  const [nameInput, setNameInput] = useState(() => readStoredSession()?.name ?? '');
  const [avatarInput, setAvatarInput] = useState(() => readStoredSession()?.avatar ?? '🎅');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [answeredQuestionIdx, setAnsweredQuestionIdx] = useState<number | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const currentPlayer = useMemo(
    () => (session ? players.find((p) => p.id === session.id) ?? null : null),
    [players, session]
  );

  const sortedPlayers = useMemo(() => sortLeaderboard(players), [players]);
  const myRank = useMemo(
    () => (currentPlayer ? sortedPlayers.findIndex((p) => p.id === currentPlayer.id) + 1 : 0),
    [sortedPlayers, currentPlayer]
  );

  const takenNames = useMemo(
    () => new Set(players.map((p) => p.name.trim().toLowerCase())),
    [players]
  );

  // Reloj fluido de 100ms
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 100);
    return () => window.clearInterval(timer);
  }, []);

  // Heartbeat cada 15s mientras esté unido
  useEffect(() => {
    if (!session?.id) return;
    void sendHeartbeat(session.id);
    const id = window.setInterval(() => {
      void sendHeartbeat(session.id);
    }, 15_000);
    return () => window.clearInterval(id);
  }, [session?.id]);

  // Limpiar selección local al cambiar de pregunta
  useEffect(() => {
    if (!room) return;
    if (answeredQuestionIdx !== null && answeredQuestionIdx !== room.current_question_index) {
      setAnsweredQuestionIdx(null);
      setSelectedChoice(null);
    }
  }, [room?.current_question_index, answeredQuestionIdx, room]);

  // Si el Host expulsó al jugador, permitir volver a unirse
  useEffect(() => {
    if (!loading && session && players.length >= 0 && room?.phase === 'LOBBY') {
      // Si no está en la lista después de cargar, puede haber sido expulsado o reiniciado
      // No borramos automáticamente en el primer render, solo si el usuario pulsa salir
    }
  }, [loading, session, players, room?.phase]);

  const handleJoin = async () => {
    const clean = nameInput.trim();
    if (!clean) {
      setJoinError('Escribe tu nombre o elige uno de la lista.');
      return;
    }
    setJoining(true);
    setJoinError(null);
    try {
      const id = session?.id ?? crypto.randomUUID();
      const joined = await joinPlayer(id, clean, avatarInput);
      const nextSession: StoredSession = { id: joined.id, name: joined.name, avatar: joined.avatar };
      localStorage.setItem(PLAYER_SESSION_KEY, JSON.stringify(nextSession));
      setSession(nextSession);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : 'No se pudo unir');
    } finally {
      setJoining(false);
    }
  };

  const handleAnswer = async (choice: 1 | 2 | 3 | 4) => {
    if (!session || !room || room.phase !== 'QUESTION') return;
    if (answeredQuestionIdx === room.current_question_index || submitting) return;

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(18);
    }
    setSelectedChoice(choice);
    setAnsweredQuestionIdx(room.current_question_index);
    setSubmitting(true);
    try {
      await submitAnswer(session.id, choice);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLeave = () => {
    localStorage.removeItem(PLAYER_SESSION_KEY);
    setSession(null);
  };

  if (loading && !room) {
    return (
      <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24 }}>
        <Text size="lg" color="secondary">
          Conectando con la Trivia Navideña... 🎄
        </Text>
      </div>
    );
  }

  // 1. Pantalla de entrada (si no tiene sesión o fue expulsado)
  if (!session || !currentPlayer) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '16px',
          maxWidth: 480,
          margin: '0 auto',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div className="glass-card" style={{ padding: '24px 20px' }}>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div style={{ fontSize: '2.2rem', marginBottom: 4 }}>🎄</div>
            <Heading level={2} justify="center" className="display-title">
              TRIVIA NAVIDEÑA
            </Heading>
            <Text size="sm" color="secondary" as="p" justify="center">
              Familia Vergara Castaño
            </Text>
          </div>

          {error && (
            <div style={{ marginBottom: 12 }}>
              <Banner status="error" title={error} collapsible={false} />
            </div>
          )}
          {joinError && (
            <div style={{ marginBottom: 12 }}>
              <Banner status="warning" title={joinError} collapsible={false} />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <TextInput
              label="Tu nombre"
              placeholder="Ej. Matías"
              value={nameInput}
              onChange={setNameInput}
              onEnter={handleJoin}
              hasClear
              width="100%"
            />

            <div>
              <Text size="xsm" color="secondary" weight="semibold" as="div">
                Nombres rápidos:
              </Text>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 8 }}>
                {SUGGESTED_NAMES.map((n) => {
                  const isSelected = nameInput.trim().toLowerCase() === n.toLowerCase();
                  const isTaken = takenNames.has(n.toLowerCase());
                  return (
                    <button
                      key={n}
                      type="button"
                      className={`chip-btn ${isSelected ? 'selected' : ''} ${isTaken && !isSelected ? 'taken' : ''}`}
                      onClick={() => setNameInput(n)}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Text size="xsm" color="secondary" weight="semibold" as="div">
                Elige tu avatar:
              </Text>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(6, 1fr)',
                  gap: 8,
                  marginTop: 8,
                }}
              >
                {CHRISTMAS_AVATARS.map((emo) => {
                  const active = avatarInput === emo;
                  return (
                    <button
                      key={emo}
                      type="button"
                      onClick={() => setAvatarInput(emo)}
                      style={{
                        fontSize: '1.55rem',
                        padding: '8px 0',
                        borderRadius: 14,
                        border: active ? '2px solid #155D3B' : '1px solid rgba(23,35,28,0.1)',
                        background: active ? 'rgba(21, 93, 59, 0.14)' : 'rgba(255,255,255,0.8)',
                        cursor: 'pointer',
                      }}
                    >
                      {emo}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              label={joining ? 'Entrando...' : 'Unirme al Juego'}
              isLoading={joining}
              onClick={handleJoin}
              width="100%"
            />

            <div style={{ textAlign: 'center', marginTop: 4 }}>
              <a
                href="/host"
                style={{
                  color: '#52635A',
                  fontSize: '0.84rem',
                  textDecoration: 'none',
                  fontWeight: 500,
                }}
              >
                Modo TV / Presentador →
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const remainingMs = room ? computeRemainingMs(room, nowMs + serverOffsetMs) : 0;
  const currentQuestion = room ? questions[room.current_question_index] : undefined;
  const hasAnsweredCurrent =
    room !== null && answeredQuestionIdx === room.current_question_index;

  // 2. Sala de espera (LOBBY)
  if (!room || room.phase === 'LOBBY') {
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
          position: 'relative',
          zIndex: 1,
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
          className="glass-card"
          style={{ width: '100%', maxWidth: 420, padding: 28, textAlign: 'center' }}
        >
          <div style={{ fontSize: '4rem', marginBottom: 8 }}>{currentPlayer.avatar}</div>
          <Heading level={2} justify="center">
            ¡Ya estás dentro!
          </Heading>
          <Text size="xl" weight="bold" as="p" justify="center" color="accent">
            {currentPlayer.name}
          </Text>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 14,
              padding: '6px 14px',
              borderRadius: 999,
              background: 'rgba(21, 93, 59, 0.08)',
            }}
          >
            <StatusDot variant="success" label="Conectado" isPulsing />
            <Text size="sm" color="secondary">
              Esperando que comience en la TV ({players.length} listos)
            </Text>
          </div>
          <div style={{ marginTop: 22 }}>
            <Button variant="ghost" size="sm" label="Cambiar nombre" onClick={handleLeave} />
          </div>
        </motion.div>
      </div>
    );
  }

  // 3. Anticipación (GET_READY)
  if (room.phase === 'GET_READY') {
    const sec = Math.max(1, Math.ceil(remainingMs / 1000));
    const progressValue = Math.min(
      GET_READY_DURATION_MS,
      Math.max(0, GET_READY_DURATION_MS - remainingMs)
    );
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
          textAlign: 'center',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <motion.div
          key={room.current_question_index}
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.12, duration: 0.42 }}
          className="glass-card"
          style={{
            width: '100%',
            maxWidth: 460,
            padding: '28px 22px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
            <Badge
              label={`Pregunta ${room.current_question_index + 1} de ${questions.length || 24}`}
              variant="neutral"
            />
            <Badge label={`✨ ${currentQuestion?.persona ?? '...'}`} variant="warning" />
          </div>

          <Heading level={2} justify="center" className="display-title" style={{ marginTop: 4 }}>
            {currentQuestion?.pregunta ?? 'Preparando pregunta...'}
          </Heading>

          <div style={{ width: '100%', maxWidth: 280, marginTop: 8 }}>
            <ProgressBar
              label="Tiempo para ver las opciones"
              isLabelHidden
              value={progressValue}
              max={GET_READY_DURATION_MS}
              variant="accent"
            />
            <div style={{ marginTop: 10 }}>
              <Text size="sm" color="secondary" weight="semibold" as="div">
                Opciones en{' '}
                <span className="tabular-nums" style={{ color: '#155D3B', fontWeight: 900, fontSize: '1.05rem' }}>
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

  // 4. Pregunta activa o Pausada (QUESTION / PAUSED)
  if (room.phase === 'QUESTION' || room.phase === 'PAUSED') {
    return (
      <div
        style={{
          height: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          padding: '12px 14px 16px',
          maxWidth: 540,
          margin: '0 auto',
          position: 'relative',
          zIndex: 1,
          overflow: 'hidden',
        }}
      >
        <div
          className="glass-bar"
          style={{
            borderRadius: 16,
            padding: '10px 14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
            flexShrink: 0,
          }}
        >
          <Text size="sm" weight="bold">
            {currentPlayer.avatar} {currentPlayer.name}
          </Text>
          <span className="tabular-nums" style={{ fontWeight: 800, color: '#155D3B' }}>
            {formatSeconds(remainingMs)}s
          </span>
        </div>

        <div style={{ marginBottom: 8, flexShrink: 0 }}>
          <ProgressBar
            label="Tiempo restante"
            isLabelHidden
            value={remainingMs}
            max={QUESTION_DURATION_MS}
            variant={remainingMs <= 5000 ? 'error' : 'accent'}
          />
        </div>

        {currentQuestion && room.phase === 'QUESTION' && !hasAnsweredCurrent && (
          <div
            className="glass-bar"
            style={{
              borderRadius: 14,
              padding: '8px 12px',
              marginBottom: 10,
              flexShrink: 0,
              textAlign: 'center',
            }}
          >
            <Text size="sm" weight="bold" maxLines={2} as="div" justify="center">
              {currentQuestion.pregunta}
            </Text>
          </div>
        )}

        {room.phase === 'PAUSED' ? (
          <div
            className="glass-card"
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: 24,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: 8 }}>⏸️</div>
            <Heading level={3} justify="center">
              Juego en pausa
            </Heading>
            <Text color="secondary" as="p" justify="center">
              El presentador reanudará en un momento.
            </Text>
          </div>
        ) : hasAnsweredCurrent ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card"
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: 24,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '3.2rem', marginBottom: 10 }}>✅</div>
            <Heading level={3} justify="center">
              ¡Respuesta enviada!
            </Heading>
            <Text color="secondary" as="p" justify="center">
              Elegiste la opción {selectedChoice}. Esperando a los demás...
            </Text>
          </motion.div>
        ) : (
          <div
            style={{
              flex: 1,
              display: 'grid',
              gridTemplateRows: 'repeat(4, 1fr)',
              gap: 10,
              minHeight: 0,
            }}
          >
            {KAHOOT_OPTIONS.map((opt, idx) => {
              const optionText = currentQuestion?.opciones[idx] ?? `Opción ${opt.index}`;
              return (
                <button
                  key={opt.index}
                  type="button"
                  className="kahoot-btn"
                  style={{ backgroundColor: opt.color, height: '100%' }}
                  onPointerDown={() => {
                    void handleAnswer(opt.index);
                  }}
                >
                  <KahootShape shape={opt.shape} size={28} />
                  <span style={{ fontSize: '1.05rem', lineHeight: 1.2 }}>{optionText}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // 5. Feedback instantáneo (REVEAL)
  if (room.phase === 'REVEAL') {
    const isCorrect = currentPlayer.last_round_correct === true;
    const bg = isCorrect ? '#155D3B' : '#C81634';

    return (
      <div
        style={{
          minHeight: '100dvh',
          background: bg,
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 24,
          textAlign: 'center',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.25, duration: 0.4 }}
          style={{ maxWidth: 420, width: '100%' }}
        >
          <div style={{ fontSize: '4.2rem', marginBottom: 8 }}>{isCorrect ? '🎉' : '😅'}</div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 900, margin: '0 0 8px' }}>
            {isCorrect ? '¡Correcto!' : '¡Casi!'}
          </h1>
          <p className="tabular-nums" style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 18px' }}>
            {isCorrect ? `+${currentPlayer.last_round_points} pts` : '+0 pts'}
          </p>

          <div
            style={{
              background: 'rgba(255, 255, 255, 0.16)',
              borderRadius: 20,
              padding: '16px 20px',
              backdropFilter: 'blur(12px)',
            }}
          >
            <div style={{ fontSize: '0.95rem', opacity: 0.9 }}>Tu puntaje total</div>
            <div className="tabular-nums" style={{ fontSize: '2rem', fontWeight: 900 }}>
              {currentPlayer.score.toLocaleString('es-CO')} pts
            </div>
            <div style={{ fontSize: '0.95rem', marginTop: 4, opacity: 0.92 }}>
              Puesto actual: #{myRank} de {players.length}
            </div>
          </div>

          <p style={{ marginTop: 22, fontSize: '0.92rem', opacity: 0.85 }}>
            Mira la TV para ver la tabla de posiciones...
          </p>
        </motion.div>
      </div>
    );
  }

  // 6. Podio final (PODIUM)
  const prizeNote =
    myRank === 1
      ? `${PODIUM_PRIZES.first.medal} ${PODIUM_PRIZES.first.title}: ${PODIUM_PRIZES.first.prize}`
      : myRank === 2
        ? `${PODIUM_PRIZES.second.medal} ${PODIUM_PRIZES.second.title}: ${PODIUM_PRIZES.second.prize}`
        : myRank === 3
          ? `${PODIUM_PRIZES.third.medal} ${PODIUM_PRIZES.third.title}`
          : '¡Gracias por jugar en familia esta Navidad! 🎄';

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        textAlign: 'center',
        position: 'relative',
        zIndex: 1,
      }}
    >
      <div className="glass-card" style={{ width: '100%', maxWidth: 440, padding: 28 }}>
        <div style={{ fontSize: '3.5rem', marginBottom: 8 }}>{currentPlayer.avatar}</div>
        <Heading level={2} justify="center">
          ¡Feliz Navidad, {currentPlayer.name}!
        </Heading>
        <div
          className="tabular-nums"
          style={{ fontSize: '2.6rem', fontWeight: 900, color: '#155D3B', margin: '12px 0 4px' }}
        >
          Puesto #{myRank}
        </div>
        <Text size="lg" weight="bold" as="p" justify="center">
          {currentPlayer.score.toLocaleString('es-CO')} puntos · {currentPlayer.correct_count} aciertos
        </Text>
        <div
          style={{
            marginTop: 18,
            padding: 16,
            borderRadius: 16,
            background: 'rgba(212, 175, 55, 0.14)',
            border: '1px solid rgba(212, 175, 55, 0.4)',
          }}
        >
          <Text size="sm" weight="semibold" as="p" justify="center">
            {prizeNote}
          </Text>
        </div>
      </div>
    </div>
  );
}
