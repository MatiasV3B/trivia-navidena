import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Crown,
  Gift,
  Medal,
  PauseCircle,
  Sparkles,
  TreePine,
  XCircle,
} from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import {
  GET_READY_DURATION_MS,
  KAHOOT_OPTIONS,
  PLAYER_SESSION_KEY,
  PODIUM_PRIZES,
  QUESTION_DURATION_MS,
  SUGGESTED_NAMES,
} from '../lib/constants';
import { getPersonPhoto } from '../lib/personPhotos';
import { computeRemainingMs, formatSeconds, sortLeaderboard } from '../lib/scoring';
import { joinPlayer, sendHeartbeat, submitAnswer } from '../lib/supabase';
import { useTriviaRealtime } from '../lib/useTriviaRealtime';
import { KahootShape } from '../components/KahootShape';
import { ConfettiCanvas } from '../components/ConfettiCanvas';
import { AVATAR_DEFS, PlayerAvatarIcon } from '../components/PlayerAvatarIcon';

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
  const [avatarInput, setAvatarInput] = useState(() => readStoredSession()?.avatar ?? 'tree');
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
      <div
        style={{
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          padding: 24,
          position: 'relative',
          zIndex: 1,
        }}
      >
        <span className="loading-on-dark" style={{ fontSize: '1.1rem', fontWeight: 700 }}>
          Conectando con El Reto 24 del 24...
        </span>
      </div>
    );
  }

  // 1. Pantalla de entrada (mobile-first, íconos limpios y animación spring)
  if (!session || !currentPlayer) {
    return (
      <div
        className="mobile-shell"
        style={{
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '54px 16px 88px',
          maxWidth: 460,
          margin: '0 auto',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.14, duration: 0.48 }}
          className="glass-card"
          style={{ padding: '24px 20px' }}
        >
          <div
            style={{
              textAlign: 'center',
              marginBottom: 18,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span className="icon-badge">
              <TreePine size={26} strokeWidth={2.2} />
            </span>
            <Heading level={2} justify="center" className="display-title" style={{ marginTop: 4 }}>
              EL RETO 24 DEL 24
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

          <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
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
                Nombres rápidos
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
                Elige tu insignia
              </Text>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(6, 1fr)',
                  gap: 8,
                  marginTop: 8,
                }}
              >
                {AVATAR_DEFS.map((def) => {
                  const active = avatarInput === def.id;
                  const Icon = def.Icon;
                  return (
                    <button
                      key={def.id}
                      type="button"
                      aria-label={def.label}
                      onClick={() => setAvatarInput(def.id)}
                      style={{
                        aspectRatio: '1 / 1',
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: active ? '2px solid #FFD166' : '1px solid rgba(255,255,255,0.2)',
                        background: active ? def.bg : 'rgba(255,255,255,0.1)',
                        color: '#FFFFFF',
                        boxShadow: active ? '0 0 0 2px rgba(255, 209, 102, 0.3)' : 'none',
                        transform: active ? 'scale(1.06)' : 'scale(1)',
                        transition: 'transform 120ms ease, background-color 120ms ease',
                        cursor: 'pointer',
                      }}
                    >
                      <Icon size={20} strokeWidth={2.2} />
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

            <div style={{ textAlign: 'center', marginTop: 2 }}>
              <a
                href="/host"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  color: 'rgba(255, 255, 255, 0.82)',
                  fontSize: '0.84rem',
                  textDecoration: 'none',
                  fontWeight: 500,
                }}
              >
                Modo TV / Presentador
                <ChevronRight size={14} />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  const remainingMs = room ? computeRemainingMs(room, nowMs + serverOffsetMs) : 0;
  const currentQuestion = room ? questions[room.current_question_index] : undefined;
  const photo = getPersonPhoto(currentQuestion?.persona);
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
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', bounce: 0.16, duration: 0.44 }}
          className="glass-card"
          style={{
            width: '100%',
            maxWidth: 420,
            padding: '32px 24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <PlayerAvatarIcon avatar={currentPlayer.avatar} size={76} />
          <Heading level={2} justify="center" style={{ marginTop: 6 }}>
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
              marginTop: 8,
              padding: '7px 14px',
              borderRadius: 999,
              background: 'rgba(21, 93, 59, 0.08)',
            }}
          >
            <StatusDot variant="success" label="Conectado" isPulsing />
            <Text size="sm" color="secondary">
              Esperando en la TV ({players.length} listos)
            </Text>
          </div>
          <div style={{ marginTop: 14 }}>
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
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.14, duration: 0.44 }}
          className="glass-card"
          style={{
            width: '100%',
            maxWidth: 440,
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
            <Badge
              label={currentQuestion?.persona ?? '...'}
              variant="warning"
              icon={<Sparkles size={13} />}
            />
          </div>

          {photo && (
            <motion.img
              src={photo}
              alt={currentQuestion?.persona ?? ''}
              loading="eager"
              decoding="sync"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              className="gold-glow"
              style={{
                width: 196,
                height: 228,
                borderRadius: 22,
                objectFit: 'cover',
                objectPosition: 'center 20%',
                border: '3px solid #FFD166',
                display: 'block',
              }}
            />
          )}

          <Heading level={2} justify="center" className="display-title" style={{ marginTop: 2 }}>
            {currentQuestion?.pregunta ?? 'Preparando pregunta...'}
          </Heading>

          <div style={{ width: '100%', maxWidth: 280, marginTop: 6 }}>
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
                <span className="tabular-nums" style={{ color: '#FFD166', fontWeight: 900, fontSize: '1.05rem' }}>
                  {sec}s
                </span>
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
        className="mobile-shell"
        style={{
          height: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          padding: '42px 14px 18px',
          maxWidth: 520,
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
            padding: '8px 12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <PlayerAvatarIcon avatar={currentPlayer.avatar} size={28} />
            <Text size="sm" weight="bold" maxLines={1}>
              {currentPlayer.name}
            </Text>
          </div>
          <span
            className="tabular-nums"
            style={{
              fontWeight: 800,
              fontSize: '0.98rem',
              color: remainingMs <= 5000 ? '#FF5C77' : '#FFD166',
            }}
          >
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
              padding: '9px 12px',
              marginBottom: 10,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              textAlign: photo ? 'left' : 'center',
            }}
          >
            {photo && (
              <img
                src={photo}
                alt={currentQuestion.persona}
                loading="eager"
                decoding="sync"
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 14,
                  objectFit: 'cover',
                  objectPosition: 'center 20%',
                  border: '2px solid #FFD166',
                  flexShrink: 0,
                  display: 'block',
                }}
              />
            )}
            <Text size="sm" weight="bold" maxLines={2} as="div" justify={photo ? 'start' : 'center'}>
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
              gap: 10,
              padding: 24,
              textAlign: 'center',
            }}
          >
            <PauseCircle size={48} color="#FFD166" />
            <Heading level={3} justify="center">
              Juego en pausa
            </Heading>
            <Text color="secondary" as="p" justify="center">
              El presentador reanudará en un momento.
            </Text>
          </div>
        ) : hasAnsweredCurrent ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', bounce: 0.16, duration: 0.36 }}
            className="glass-card"
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 10,
              padding: 24,
              textAlign: 'center',
            }}
          >
            <CheckCircle2 size={52} color="#FFD166" strokeWidth={2.2} />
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
                  <KahootShape shape={opt.shape} size={26} />
                  <span style={{ fontSize: '1.02rem', lineHeight: 1.22 }}>{optionText}</span>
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
    const bg = isCorrect
      ? 'linear-gradient(180deg, #0E452B 0%, #155D3B 100%)'
      : 'linear-gradient(180deg, #9E1B32 0%, #C81634 100%)';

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
        {isCorrect && <ConfettiCanvas withFireworks={false} />}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={
            isCorrect
              ? { opacity: 1, scale: [0.85, 1.06, 1] }
              : { opacity: 1, scale: 1, x: [0, -10, 10, -7, 7, 0] }
          }
          transition={{ type: 'spring', stiffness: 220, damping: 14 }}
          style={{
            maxWidth: 420,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            position: 'relative',
            zIndex: 6,
          }}
        >
          {isCorrect ? (
            <CheckCircle2 size={64} color="#FFD166" strokeWidth={2.2} />
          ) : (
            <XCircle size={64} color="#FFE4E8" strokeWidth={2.2} />
          )}
          <h1 style={{ fontSize: '2.25rem', fontWeight: 900, margin: '2px 0 0', letterSpacing: '-0.025em' }}>
            {isCorrect ? '¡Correcto!' : '¡Casi!'}
          </h1>
          <p className="tabular-nums" style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 12px', color: '#FFD166' }}>
            {isCorrect ? `+${currentPlayer.last_round_points} pts` : '+0 pts'}
          </p>

          <div
            style={{
              width: '100%',
              background: 'rgba(255, 255, 255, 0.16)',
              borderRadius: 22,
              padding: '18px 22px',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
            }}
          >
            <div style={{ fontSize: '0.92rem', opacity: 0.9 }}>Tu puntaje total</div>
            <div className="tabular-nums" style={{ fontSize: '2.1rem', fontWeight: 900 }}>
              {currentPlayer.score.toLocaleString('es-CO')} pts
            </div>
            <div style={{ fontSize: '0.95rem', marginTop: 4, opacity: 0.92 }}>
              Puesto actual: #{myRank} de {players.length}
            </div>
          </div>

          <p style={{ marginTop: 16, fontSize: '0.92rem', opacity: 0.85 }}>
            Mira la TV para ver la tabla de posiciones.
          </p>
        </motion.div>
      </div>
    );
  }

  // 6. Podio final (PODIUM)
  const PrizeIcon = myRank === 1 ? Crown : myRank === 2 ? Gift : myRank === 3 ? Award : Medal;
  const prizeNote =
    myRank === 1
      ? `${PODIUM_PRIZES.first.title}: ${PODIUM_PRIZES.first.prize}`
      : myRank === 2
        ? `${PODIUM_PRIZES.second.title}: ${PODIUM_PRIZES.second.prize}`
        : myRank === 3
          ? `${PODIUM_PRIZES.third.title}: ${PODIUM_PRIZES.third.prize}`
          : '¡Gracias por jugar en familia esta Navidad!';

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
      {myRank >= 1 && myRank <= 3 && <ConfettiCanvas withFireworks />}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }}
        className="glass-card"
        style={{
          width: '100%',
          maxWidth: 440,
          padding: 28,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <PlayerAvatarIcon avatar={currentPlayer.avatar} size={72} />
        <Heading level={2} justify="center" style={{ marginTop: 4 }}>
          ¡Feliz Navidad, {currentPlayer.name}!
        </Heading>
        <div
          className="tabular-nums"
          style={{ fontSize: '2.5rem', fontWeight: 900, color: '#FFD166', marginTop: 4 }}
        >
          Puesto #{myRank}
        </div>
        <Text size="lg" weight="bold" as="p" justify="center">
          {currentPlayer.score.toLocaleString('es-CO')} puntos · {currentPlayer.correct_count} aciertos
        </Text>
        <div
          style={{
            marginTop: 12,
            padding: 16,
            borderRadius: 16,
            background: 'rgba(212, 175, 55, 0.14)',
            border: '1px solid rgba(212, 175, 55, 0.4)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <PrizeIcon size={24} color="#B88918" />
          <Text size="sm" weight="semibold" as="p" justify="center">
            {prizeNote}
          </Text>
        </div>
      </motion.div>
    </div>
  );
}
