import { GET_READY_DURATION_MS, QUESTION_DURATION_MS } from './constants';
import type { TriviaPlayer, TriviaRoom } from './types';

export function calculateKahootPoints(isCorrect: boolean, elapsedMs: number): number {
  if (!isCorrect) return 0;
  if (elapsedMs < 5_000) return 1000;
  if (elapsedMs <= 10_000) return 800;
  return 500;
}

export function sortLeaderboard(players: readonly TriviaPlayer[]): TriviaPlayer[] {
  return [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.total_correct_ms !== b.total_correct_ms) {
      return a.total_correct_ms - b.total_correct_ms;
    }
    if (b.correct_count !== a.correct_count) return b.correct_count - a.correct_count;
    return a.name.localeCompare(b.name, 'es');
  });
}

export function computeRemainingMs(room: TriviaRoom, serverNowMs: number): number {
  if (room.phase === 'GET_READY') {
    const started = new Date(room.phase_started_at).getTime();
    return Math.max(0, GET_READY_DURATION_MS - (serverNowMs - started));
  }

  if (room.phase === 'QUESTION' && room.question_started_at) {
    const started = new Date(room.question_started_at).getTime();
    const elapsed = serverNowMs - started - room.paused_accumulated_ms;
    return Math.max(0, QUESTION_DURATION_MS - elapsed);
  }

  if (room.phase === 'PAUSED' && room.question_started_at && room.paused_at) {
    const started = new Date(room.question_started_at).getTime();
    const pausedAt = new Date(room.paused_at).getTime();
    const elapsed = pausedAt - started - room.paused_accumulated_ms;
    return Math.max(0, QUESTION_DURATION_MS - elapsed);
  }

  return 0;
}

export function formatSeconds(ms: number): string {
  return (Math.max(0, ms) / 1000).toFixed(1);
}
