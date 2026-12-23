import { useCallback, useEffect, useState } from 'react';
import { fetchInitialSnapshot, getServerTime, supabase } from './supabase';
import type { PublicQuestion, TriviaPlayer, TriviaRoom } from './types';

export function useTriviaRealtime() {
  const [room, setRoom] = useState<TriviaRoom | null>(null);
  const [players, setPlayers] = useState<TriviaPlayer[]>([]);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncAll = useCallback(async () => {
    try {
      const [snapshot, serverNow] = await Promise.all([
        fetchInitialSnapshot(),
        getServerTime(),
      ]);
      if (snapshot.room) setRoom(snapshot.room);
      setPlayers(snapshot.players);
      if (snapshot.questions.length > 0) setQuestions(snapshot.questions);
      setServerOffsetMs(serverNow - Date.now());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void syncAll();

    const channel = supabase
      .channel('trivia-navidad-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'trivia_rooms', filter: 'id=eq.NAVIDAD' },
        (payload) => {
          if (payload.new) {
            setRoom(payload.new as TriviaRoom);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'trivia_players', filter: 'room_id=eq.NAVIDAD' },
        (payload) => {
          if (payload.eventType === 'INSERT' && payload.new) {
            const incoming = payload.new as TriviaPlayer;
            setPlayers((prev) =>
              prev.some((p) => p.id === incoming.id)
                ? prev.map((p) => (p.id === incoming.id ? incoming : p))
                : [...prev, incoming]
            );
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            const updated = payload.new as TriviaPlayer;
            setPlayers((prev) =>
              prev.some((p) => p.id === updated.id)
                ? prev.map((p) => (p.id === updated.id ? updated : p))
                : [...prev, updated]
            );
          } else if (payload.eventType === 'DELETE' && payload.old) {
            const removedId = (payload.old as { id: string }).id;
            setPlayers((prev) => prev.filter((p) => p.id !== removedId));
          }
        }
      )
      .subscribe();

    const pollInterval = window.setInterval(() => {
      void syncAll();
    }, 3000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void syncAll();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(pollInterval);
      document.removeEventListener('visibilitychange', onVisibility);
      void supabase.removeChannel(channel);
    };
  }, [syncAll]);

  return {
    room,
    players,
    questions,
    serverOffsetMs,
    loading,
    error,
    refresh: syncAll,
  };
}
