/**
 * Mapa de fotos originales en alta resolución por familiar (ubicadas en public/images/people/).
 */
export const PERSON_PHOTOS: Record<string, string> = {
  'Abuela Olga': '/images/people/olga.jpeg?v=3',
  Catalina: '/images/people/cata.jpeg?v=3',
  Emi: '/images/people/emi.jpeg?v=3',
  Geovanny: '/images/people/gio.jpeg?v=3',
  Giu: '/images/people/giu.jpeg?v=3',
  Juan: '/images/people/juan.jpeg?v=3',
  Matías: '/images/people/mati.jpeg?v=3',
  Noah: '/images/people/noah.jpeg?v=3',
  Sofi: '/images/people/sofi.jpeg?v=3',
  'Tía Adri': '/images/people/tia-adri.jpeg?v=3',
  'Tío Dani': '/images/people/tio-dani.jpeg?v=3',
  Wilson: '/images/people/wilson.jpeg?v=3',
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

export function preloadAllPersonPhotos(): void {
  if (typeof window === 'undefined') return;
  for (const url of Object.values(PERSON_PHOTOS)) {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  }
}
