import { createClient } from '@supabase/supabase-js';
import type { PublicQuestion, TriviaPlayer, TriviaRoom } from './types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseKey) {
  console.error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en el entorno.');
}

export const supabase = createClient(supabaseUrl ?? '', supabaseKey ?? '', {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export async function getServerTime(): Promise<number> {
  const t0 = Date.now();
  const { data, error } = await supabase.rpc('trivia_get_server_time');
  const t1 = Date.now();
  if (error || !data) return Date.now();
  const rttHalf = Math.round((t1 - t0) / 2);
  return new Date(data as string).getTime() + rttHalf;
}

export async function fetchInitialSnapshot(): Promise<{
  room: TriviaRoom | null;
  players: TriviaPlayer[];
  questions: PublicQuestion[];
}> {
  const [roomRes, playersRes, questionsRes] = await Promise.all([
    supabase.from('trivia_rooms').select('*').eq('id', 'NAVIDAD').single(),
    supabase.from('trivia_players').select('*').eq('room_id', 'NAVIDAD').order('created_at', { ascending: true }),
    supabase.from('trivia_questions_public').select('*').order('id', { ascending: true }),
  ]);

  return {
    room: (roomRes.data as TriviaRoom | null) ?? null,
    players: (playersRes.data as TriviaPlayer[] | null) ?? [],
    questions: (questionsRes.data as PublicQuestion[] | null) ?? [],
  };
}

export async function verifyHostPin(pin: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('trivia_verify_host_pin', { p_pin: pin });
  if (error) return false;
  return Boolean(data);
}

export async function joinPlayer(
  playerId: string,
  name: string,
  avatar: string
): Promise<TriviaPlayer> {
  const { data, error } = await supabase.rpc('trivia_join_player', {
    p_player_id: playerId,
    p_name: name,
    p_avatar: avatar,
  });
  if (error || !data) {
    throw new Error(error?.message ?? 'No se pudo unir a la sala');
  }
  return data as TriviaPlayer;
}

export async function sendHeartbeat(playerId: string): Promise<void> {
  await supabase.rpc('trivia_heartbeat', { p_player_id: playerId });
}

export async function submitAnswer(
  playerId: string,
  choice: 1 | 2 | 3 | 4
): Promise<{ ok: boolean; reason?: string }> {
  const { data, error } = await supabase.rpc('trivia_submit_answer', {
    p_player_id: playerId,
    p_choice: choice,
  });
  if (error) return { ok: false, reason: error.message };
  return (data as { ok: boolean; reason?: string }) ?? { ok: false };
}

export type HostActionType =
  | 'start'
  | 'open_question'
  | 'pause'
  | 'resume'
  | 'reveal'
  | 'next'
  | 'reset'
  | 'kick'
  | 'spawn_bots'
  | 'clear_bots'
  | 'bot_answer';

export async function hostAction(
  pin: string,
  action: HostActionType,
  payload: Record<string, unknown> = {}
): Promise<void> {
  const { error } = await supabase.rpc('trivia_host_action', {
    p_pin: pin,
    p_action: action,
    p_payload: payload,
  });
  if (error) {
    throw new Error(error.message);
  }
}
