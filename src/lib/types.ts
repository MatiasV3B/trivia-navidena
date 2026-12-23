export type GamePhase =
  | 'LOBBY'
  | 'GET_READY'
  | 'QUESTION'
  | 'PAUSED'
  | 'REVEAL'
  | 'PODIUM';

export interface PublicQuestion {
  id: number;
  persona: string;
  pregunta: string;
  opciones: [string, string, string, string];
}

export interface QuestionWithAnswer extends PublicQuestion {
  correcta: 1 | 2 | 3 | 4;
}

export interface TriviaRoom {
  id: string;
  phase: GamePhase;
  current_question_index: number;
  phase_started_at: string;
  question_started_at: string | null;
  paused_at: string | null;
  paused_accumulated_ms: number;
  answered_count: number;
  vote_counts: [number, number, number, number];
  revealed_correct_option: number | null;
  updated_at: string;
}

export interface TriviaPlayer {
  id: string;
  room_id: string;
  name: string;
  avatar: string;
  score: number;
  total_correct_ms: number;
  correct_count: number;
  is_bot: boolean;
  last_seen_at: string;
  last_round_points: number;
  last_round_correct: boolean | null;
  last_round_choice: number | null;
  last_round_time_ms: number | null;
  created_at: string;
}

export type KahootShapeType = 'triangle' | 'diamond' | 'circle' | 'square';

export interface KahootOptionMeta {
  index: 1 | 2 | 3 | 4;
  label: string;
  color: string;
  hoverColor: string;
  shape: KahootShapeType;
}
