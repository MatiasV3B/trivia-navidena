/**
 * Mapa opcional de fotos por familiar.
 * Cuando agregues imágenes en public/images/people/, registra aquí la ruta
 * (ej. Emi: '/images/people/emi.jpg') y aparecerán automáticamente antes y durante cada pregunta.
 */
export const PERSON_PHOTOS: Record<string, string> = {};

export function getPersonPhoto(persona?: string): string | null {
  if (!persona) return null;
  return PERSON_PHOTOS[persona.trim()] ?? null;
}
