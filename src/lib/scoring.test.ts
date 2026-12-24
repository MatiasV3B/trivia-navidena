import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateKahootPoints, computeRemainingMs, sortLeaderboard } from './scoring.ts';
import { QUESTIONS_BACKUP } from './constants.ts';
import { getPersonPhoto } from './personPhotos.ts';
import type { TriviaPlayer, TriviaRoom } from './types.ts';

describe('calculateKahootPoints', () => {
  it('otorga 1000 pts si acierta en menos de 5 segundos', () => {
    assert.equal(calculateKahootPoints(true, 0), 1000);
    assert.equal(calculateKahootPoints(true, 4999), 1000);
  });

  it('otorga 800 pts si acierta entre 5 y 10 segundos inclusive', () => {
    assert.equal(calculateKahootPoints(true, 5000), 800);
    assert.equal(calculateKahootPoints(true, 10000), 800);
  });

  it('otorga 500 pts si acierta en más de 10 segundos', () => {
    assert.equal(calculateKahootPoints(true, 10001), 500);
    assert.equal(calculateKahootPoints(true, 19900), 500);
  });

  it('otorga 0 pts si falla sin importar la velocidad', () => {
    assert.equal(calculateKahootPoints(false, 1200), 0);
    assert.equal(calculateKahootPoints(false, 15000), 0);
  });
});

describe('sortLeaderboard', () => {
  const basePlayer = (overrides: Partial<TriviaPlayer>): TriviaPlayer => ({
    id: 'id',
    room_id: 'NAVIDAD',
    name: 'Jugador',
    avatar: 'tree',
    score: 0,
    total_correct_ms: 0,
    correct_count: 0,
    is_bot: false,
    last_seen_at: new Date().toISOString(),
    last_round_points: 0,
    last_round_correct: null,
    last_round_choice: null,
    last_round_time_ms: null,
    created_at: new Date().toISOString(),
    ...overrides,
  });

  it('desempata por menor tiempo acumulado en aciertos', () => {
    const p1 = basePlayer({ id: '1', name: 'Sofi', score: 1800, total_correct_ms: 9200, correct_count: 2 });
    const p2 = basePlayer({ id: '2', name: 'Juan', score: 1800, total_correct_ms: 6100, correct_count: 2 });
    const p3 = basePlayer({ id: '3', name: 'Noah', score: 2000, total_correct_ms: 8000, correct_count: 2 });

    const sorted = sortLeaderboard([p1, p2, p3]);
    assert.deepEqual(
      sorted.map((p) => p.name),
      ['Noah', 'Juan', 'Sofi']
    );
  });
});

describe('computeRemainingMs', () => {
  it('descuenta correctamente el tiempo acumulado en pausa', () => {
    const room: TriviaRoom = {
      id: 'NAVIDAD',
      phase: 'QUESTION',
      current_question_index: 0,
      phase_started_at: '2026-12-24T20:00:00.000Z',
      question_started_at: '2026-12-24T20:00:00.000Z',
      paused_at: null,
      paused_accumulated_ms: 5000,
      answered_count: 0,
      vote_counts: [0, 0, 0, 0],
      revealed_correct_option: null,
      updated_at: '2026-12-24T20:00:00.000Z',
    };

    const nowMs = new Date('2026-12-24T20:00:12.000Z').getTime();
    assert.equal(computeRemainingMs(room, nowMs), 13000);
  });
});

describe('QUESTIONS_BACKUP & PERSON_PHOTOS', () => {
  it('contiene exactamente 24 preguntas válidas, Coco sin Disney y Millonarios en la 24', () => {
    assert.equal(QUESTIONS_BACKUP.length, 24);
    assert.equal(QUESTIONS_BACKUP[4].opciones[0], 'Coco');
    assert.equal(QUESTIONS_BACKUP[23].opciones[0], 'Millonarios');
    for (const q of QUESTIONS_BACKUP) {
      assert.equal(q.opciones.length, 4);
      assert.ok(q.correcta >= 1 && q.correcta <= 4);
      for (const opt of q.opciones) {
        assert.ok(!/disney/i.test(opt), `La pregunta ${q.id} no debería contener "Disney": ${opt}`);
      }
    }
  });

  it('personaliza las 24 preguntas con el nombre o referencia del familiar', () => {
    const expectedMarkers = [
      'Emi',
      'Emi',
      'Catalina',
      'Catalina',
      'Abuela Olga',
      'Abuela Olga',
      'Geovanny',
      'Geovanny',
      'Mati',
      'Mati',
      'Tío Dani',
      'Tío Dani',
      'Tía Adri',
      'Tía Adri',
      'Giu',
      'Giu',
      'Noah',
      'Noah',
      'Juan',
      'Juan',
      'Sofi',
      'Sofi',
      'Wilson',
      'Wilson',
    ];
    QUESTIONS_BACKUP.forEach((q, idx) => {
      assert.ok(
        q.pregunta.includes(expectedMarkers[idx]),
        `La pregunta ${q.id} debería mencionar "${expectedMarkers[idx]}": ${q.pregunta}`
      );
      assert.ok(
        !/\b(es su|fue su|son sus)\b/i.test(q.pregunta),
        `La pregunta ${q.id} no debería usar redacción impersonal: ${q.pregunta}`
      );
    });
  });

  it('resuelve las 11 fotos familiares y deja pendiente a Emi', () => {
    const withPhoto = [
      'Abuela Olga',
      'Catalina',
      'Geovanny',
      'Giu',
      'Juan',
      'Matías',
      'Noah',
      'Sofi',
      'Tía Adri',
      'Tío Dani',
      'Wilson',
    ];
    for (const name of withPhoto) {
      assert.ok(getPersonPhoto(name)?.startsWith('/images/people/'), `Falta foto para ${name}`);
    }
    assert.equal(getPersonPhoto('Emi'), null);
  });
});
