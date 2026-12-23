# TRIVIA NAVIDEÑA VERGARA CASTAÑO 🎄

Aplicación web en tiempo real estilo Kahoot para jugar en familia, construida con **React 19 + TypeScript + Astryx + Motion + Supabase Realtime** y desplegada en **Vercel**.

## Vistas dentro del mismo link

- **Jugador (`/` o `/join`)**: pensado para celulares (nombres rápidos, avatares navideños, botones Kahoot táctiles, sesión persistente en `localStorage`).
- **Host / TV (`/host`)**: pensado para pantalla grande (QR automático, lista en vivo, temporizador de 20 s, audio Web Audio API con Mute, Leaderboard y Podio Final con confeti).
  - **PIN de Host por defecto**: `2412`

## Probar antes de la fiesta

1. Abre `/host` e ingresa el PIN `2412`.
2. Pulsa **"Simular 6 jugadores"** para verificar puntajes, barras de votos y podio sin necesitar 6 celulares.
3. Antes de empezar con la familia, pulsa **"Quitar bots"**.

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
