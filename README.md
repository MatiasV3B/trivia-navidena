# TRIVIA NAVIDEÑA VERGARA CASTAÑO

Aplicación web en tiempo real estilo Kahoot para jugar en familia, construida con **React 19 + TypeScript + Astryx + Motion + Supabase Realtime** y desplegada en **Vercel**.

## Vistas dentro del mismo link

- **Jugador (`/` o `/join`)**: pensado para celulares (nombres rápidos, insignias navideñas vectoriales, botones Kahoot táctiles, sesión persistente en `localStorage`).
- **Host / TV (`/host`)**: pensado para pantalla grande (QR automático, lista en vivo, temporizador de 20 s, música navideña de fondo con cambio de canción y Mute, Leaderboard y Podio Final con confeti).
  - **PIN de Host por defecto**: `2412`

## Agregar fotos de la familia (opcional)

Coloca las imágenes en `public/images/people/` y regístralas en `src/lib/personPhotos.ts` (por nombre: `Emi`, `Giu`, `Wilson`, `Sofi`, etc.). Aparecerán automáticamente antes y durante cada pregunta.

## Créditos de música

- *"We Wish You a Merry Christmas"*, *"Jingle Bells"* y *"Deck the Halls B"* — Kevin MacLeod (`incompetech.com`), bajo licencia Creative Commons: By Attribution 4.0.

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # agrega VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
npm run dev
```

## Pruebas y compilación

```bash
npm test
npm run build
```

## Limpieza después de Navidad (opcional)

Si deseas eliminar las tablas y funciones `trivia_*` de Supabase después de la fiesta, ejecuta el archivo `supabase/cleanup-after-christmas.sql` en el SQL Editor de Supabase.
