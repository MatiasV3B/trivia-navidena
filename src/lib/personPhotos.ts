/**
 * Mapa de fotos por familiar (ubicadas en public/images/people/).
 * Emi queda pendiente hasta recibir la foto final.
 */
export const PERSON_PHOTOS: Record<string, string> = {
  'Abuela Olga': '/images/people/olga.jpeg',
  Catalina: '/images/people/cata.jpeg',
  Emi: '/images/people/emi.jpeg',
  Geovanny: '/images/people/gio.jpeg',
  Giu: '/images/people/giu.jpeg',
  Juan: '/images/people/juan.jpeg',
  Matías: '/images/people/mati.jpeg?v=2',
  Noah: '/images/people/noah.jpeg',
  Sofi: '/images/people/sofi.jpeg',
  'Tía Adri': '/images/people/tia-adri.jpeg',
  'Tío Dani': '/images/people/tio-dani.jpeg',
  Wilson: '/images/people/wilson.jpeg',
};

export function getPersonPhoto(persona?: string): string | null {
  if (!persona) return null;
  const trimmed = persona.trim();
  if (PERSON_PHOTOS[trimmed]) return PERSON_PHOTOS[trimmed];
  const lower = trimmed.toLowerCase();
  for (const [key, value] of Object.entries(PERSON_PHOTOS)) {
    if (key.toLowerCase() === lower) return value;
  }
  return null;
}
