import { motion } from 'motion/react';
import type { CSSProperties } from 'react';

interface Flake {
  id: number;
  left: string;
  delay: string;
  duration: string;
  size: string;
  opacity: number;
  glyph: '❄' | '•';
  sway: string;
}

const FLAKES: Flake[] = Array.from({ length: 48 }, (_, i) => {
  const isStar = i % 4 === 0;
  const glyph: Flake['glyph'] = isStar ? '❄' : '•';
  const sizeNum = isStar ? 10 + (i % 3) * 4 : 6 + (i % 4) * 3;
  return {
    id: i,
    left: `${(i * 2.08 + ((i % 3) * 1.1)) % 98}%`,
    delay: `-${(i * 0.75) % 14}s`,
    duration: `${7.8 + (i % 7) * 1.9}s`,
    size: `${sizeNum}px`,
    opacity: 0.42 + (i % 5) * 0.12,
    glyph,
    sway: `${(i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 9)}px`,
  };
});

const SKY_STARS = Array.from({ length: 22 }, (_, i) => ({
  x: ((i * 67 + 25) % 1400) + 20,
  y: ((i * 43 + 18) % 210) + 32,
  r: 1.2 + (i % 3) * 0.7,
  delay: `${(i * 0.42) % 3.2}s`,
}));

const BULBS = Array.from({ length: 17 }, (_, i) => {
  const t = i / 16;
  const x = t * 1440;
  const localT = (t * 2) % 1;
  const y = 14 + Math.sin(localT * Math.PI) * 28;
  const colors = ['#FFD166', '#E21B3C', '#38D39F', '#FFF8E7'];
  const color = colors[i % colors.length];
  return { x, y, color, delay: `${(i * 0.32) % 2.4}s`, enterDelay: 0.08 + i * 0.035 };
});

function AnimatedPineTree({
  x,
  y,
  scale = 1,
  tone = '#0E452B',
  snowTone = '#F5F2EB',
  decorated = true,
  star = true,
  baseDelay = 0,
}: {
  x: number;
  y: number;
  scale?: number;
  tone?: string;
  snowTone?: string;
  decorated?: boolean;
  star?: boolean;
  baseDelay?: number;
}) {
  const springPiece = (delay: number) => ({
    initial: { y: -210, opacity: 0, scale: 0.75 },
    animate: { y: 0, opacity: 1, scale: 1 },
    transition: {
      type: 'spring' as const,
      stiffness: 205,
      damping: 10,
      delay: baseDelay + delay,
    },
  });

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <g className="tree-sway">
      {/* Tronco aterriza primero */}
      <motion.rect
        x="-8"
        y="-16"
        width="16"
        height="22"
        rx="3"
        fill="#4A2E1B"
        initial={{ y: -120, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: baseDelay }}
      />

      {/* Nivel inferior cae y encaja */}
      <motion.g {...springPiece(0.14)}>
        <polygon points="0,-96 -54,-16 54,-16" fill={tone} />
        <path
          d="M -20,-67 Q -6,-56 0,-64 Q 10,-55 21,-66 L 0,-96 Z"
          fill={snowTone}
          opacity="0.2"
        />
      </motion.g>

      {/* Nivel medio cae y encaja */}
      <motion.g {...springPiece(0.28)}>
        <polygon points="0,-138 -42,-58 42,-58" fill={tone} />
      </motion.g>

      {/* Punta superior cae y encaja */}
      <motion.g {...springPiece(0.42)}>
        <polygon points="0,-178 -30,-102 30,-102" fill={tone} />
        <path
          d="M -29,-102 Q -14,-93 0,-100 Q 14,-93 29,-102 L 18,-126 Q 0,-118 -18,-126 Z"
          fill={snowTone}
          opacity="0.16"
        />
        <path d="M -11,-152 Q 0,-145 11,-152 L 0,-178 Z" fill={snowTone} opacity="0.92" />
      </motion.g>

      {/* Esferas se encienden una por una */}
      {decorated && (
        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 18, delay: baseDelay + 0.62 }}
        >
          <circle cx="-16" cy="-118" r="3.6" fill="#FFD166" className="twinkle-bulb" />
          <circle cx="13" cy="-110" r="3.4" fill="#E21B3C" className="twinkle-bulb" style={{ animationDelay: '0.5s' }} />
          <circle cx="-24" cy="-76" r="4" fill="#E21B3C" className="twinkle-bulb" style={{ animationDelay: '1.0s' }} />
          <circle cx="2" cy="-72" r="3.8" fill="#FFD166" className="twinkle-bulb" style={{ animationDelay: '0.3s' }} />
          <circle cx="24" cy="-66" r="3.6" fill="#FFF8E7" className="twinkle-bulb" style={{ animationDelay: '1.4s' }} />
          <circle cx="-30" cy="-34" r="4.2" fill="#FFD166" className="twinkle-bulb" style={{ animationDelay: '0.8s' }} />
          <circle cx="-4" cy="-30" r="4" fill="#38D39F" className="twinkle-bulb" style={{ animationDelay: '1.7s' }} />
          <circle cx="26" cy="-28" r="4.2" fill="#E21B3C" className="twinkle-bulb" style={{ animationDelay: '0.4s' }} />
        </motion.g>
      )}

      {/* Estrella dorada desciende al final con rebote */}
      {star && (
        <motion.g
          initial={{ y: -120, scale: 0.2, opacity: 0, rotate: -360 }}
          animate={{ y: 0, scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 11, delay: baseDelay + 0.72 }}
        >
          <path
            d="M 0,-195 L 4,-184 L 15,-184 L 6,-177 L 9,-166 L 0,-173 L -9,-166 L -6,-177 L -15,-184 L -4,-184 Z"
            fill="#FFD166"
            className="twinkle-bulb"
          />
        </motion.g>
      )}
      </g>
    </g>
  );
}

function AnimatedGiftBox({
  x,
  y,
  w,
  h,
  color,
  ribbon,
  delay,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  ribbon: string;
  delay: number;
}) {
  return (
    <motion.g
      initial={{ y: -110, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 250, damping: 15, delay }}
    >
      <g transform={`translate(${x}, ${y})`}>
        <rect x={0} y={-h} width={w} height={h} rx="3" fill={color} />
        <rect x={w / 2 - 2.5} y={-h} width="5" height={h} fill={ribbon} />
        <rect x={0} y={-h / 2 - 2} width={w} height="4" fill={ribbon} />
        <ellipse cx={w / 2 - 5} cy={-h - 2} rx="5" ry="3" fill={ribbon} />
        <ellipse cx={w / 2 + 5} cy={-h - 2} rx="5" ry="3" fill={ribbon} />
      </g>
    </motion.g>
  );
}

export function Snowfall() {
  const bokehOrbs = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    left: `${(i * 7.3 + 4) % 94}%`,
    size: 18 + (i % 4) * 14,
    duration: `${13 + (i % 5) * 3}s`,
    delay: `-${(i * 1.4) % 12}s`,
    color: i % 3 === 0 ? 'rgba(255, 209, 102, 0.22)' : i % 3 === 1 ? 'rgba(56, 211, 159, 0.2)' : 'rgba(226, 27, 60, 0.16)',
  }));

  return (
    <div className="holiday-backdrop" aria-hidden="true">
      {/* Aurora boreal navideña */}
      <div className="holiday-aurora" />

      {/* Orbes bokeh flotantes */}
      {bokehOrbs.map((orb) => (
        <span
          key={orb.id}
          className="bokeh-orb"
          style={{
            left: orb.left,
            bottom: '-10%',
            width: orb.size,
            height: orb.size,
            background: orb.color,
            animationDuration: orb.duration,
            animationDelay: orb.delay,
          }}
        />
      ))}

      {/* Esferas navideñas colgantes en las esquinas */}
      <svg
        style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: 150, pointerEvents: 'none', zIndex: 1 }}
        viewBox="0 0 1440 150"
        preserveAspectRatio="none"
      >
        <g className="hanging-ornament" style={{ animationDelay: '0s' }}>
          <line x1="56" y1="0" x2="56" y2="54" stroke="#FFD166" strokeWidth="1.6" opacity="0.7" />
          <rect x="51" y="52" width="10" height="6" rx="2" fill="#FFD166" />
          <circle cx="56" cy="72" r="15" fill="#E21B3C" />
          <circle cx="51" cy="67" r="4" fill="rgba(255,255,255,0.45)" />
        </g>
        <g className="hanging-ornament" style={{ animationDelay: '1.1s' }}>
          <line x1="110" y1="0" x2="110" y2="34" stroke="#FFD166" strokeWidth="1.4" opacity="0.65" />
          <rect x="106" y="32" width="8" height="5" rx="2" fill="#FFD166" />
          <circle cx="110" cy="48" r="11" fill="#FFD166" />
          <circle cx="106" cy="44" r="3" fill="rgba(255,255,255,0.5)" />
        </g>
        <g className="hanging-ornament" style={{ animationDelay: '0.6s' }}>
          <line x1="1330" y1="0" x2="1330" y2="36" stroke="#FFD166" strokeWidth="1.4" opacity="0.65" />
          <rect x="1326" y="34" width="8" height="5" rx="2" fill="#FFD166" />
          <circle cx="1330" cy="50" r="11" fill="#FFD166" />
          <circle cx="1326" cy="46" r="3" fill="rgba(255,255,255,0.5)" />
        </g>
        <g className="hanging-ornament" style={{ animationDelay: '1.6s' }}>
          <line x1="1384" y1="0" x2="1384" y2="56" stroke="#FFD166" strokeWidth="1.6" opacity="0.7" />
          <rect x="1379" y="54" width="10" height="6" rx="2" fill="#FFD166" />
          <circle cx="1384" cy="74" r="15" fill="#E21B3C" />
          <circle cx="1379" cy="69" r="4" fill="rgba(255,255,255,0.45)" />
        </g>
      </svg>
      {/* Estrellas parpadeantes y estrella fugaz */}
      <svg
        style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: 260, pointerEvents: 'none', zIndex: 0 }}
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
      >
        {SKY_STARS.map((s, idx) => (
          <circle
            key={idx}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#FFF8E7"
            className="twinkle-bulb"
            style={{ animationDelay: s.delay }}
          />
        ))}
        <motion.line
          x1="-120"
          y1="40"
          x2="-20"
          y2="68"
          stroke="#FFD166"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ x: 0, y: 0, opacity: 0 }}
          animate={{ x: [0, 1650], y: [0, 210], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 8, ease: 'easeOut' }}
        />
      </svg>

      {/* Guirnalda superior desciende suavemente y enciende bombillas */}
      <motion.svg
        className="holiday-lights"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        initial={{ y: -42, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 20 }}
      >
        <path
          d="M 0 14 Q 360 58 720 14 Q 1080 58 1440 14"
          fill="none"
          stroke="rgba(11, 46, 31, 0.88)"
          strokeWidth="3.5"
        />
        <path
          d="M 0 14 Q 360 58 720 14 Q 1080 58 1440 14"
          fill="none"
          stroke="rgba(212, 175, 55, 0.4)"
          strokeWidth="1.5"
        />
        {BULBS.map((b, i) => (
          <motion.g
            key={i}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 18, delay: b.enterDelay }}
          >
            <g transform={`translate(${b.x}, ${b.y})`}>
              <rect x="-3" y="-3" width="6" height="6" rx="1.5" fill="#183D2C" />
              <circle
                cx="0"
                cy="9"
                r="11"
                fill={b.color}
                opacity="0.24"
                className="twinkle-bulb"
                style={{ animationDelay: b.delay }}
              />
              <ellipse
                cx="0"
                cy="8"
                rx="4.8"
                ry="6.5"
                fill={b.color}
                className="twinkle-bulb"
                style={{ animationDelay: b.delay }}
              />
            </g>
          </motion.g>
        ))}
      </motion.svg>

      {/* Nieve continua en capas */}
      <div className="snowfall-layer">
        {FLAKES.map((flake) => (
          <span
            key={flake.id}
            className="snowflake"
            style={
              {
                left: flake.left,
                animationDelay: flake.delay,
                animationDuration: flake.duration,
                fontSize: flake.size,
                opacity: flake.opacity,
                '--snow-sway': flake.sway,
              } as CSSProperties
            }
          >
            {flake.glyph}
          </span>
        ))}
      </div>

      {/* Horizonte inferior nevado con árboles que caen y se arman */}
      <svg
        className="holiday-landscape"
        viewBox="0 0 1440 220"
        preserveAspectRatio="xMidYMax slice"
      >
        <motion.path
          d="M 0 165 Q 240 112 520 148 Q 840 185 1120 132 Q 1300 105 1440 138 L 1440 220 L 0 220 Z"
          fill="#DDE8E1"
          opacity="0.28"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 0.28 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        />

        {/* Árboles de fondo */}
        <AnimatedPineTree x={180} y={168} scale={0.78} tone="#0D3C26" decorated={false} star={false} baseDelay={0.18} />
        <AnimatedPineTree x={320} y={176} scale={0.58} tone="#104A2F" decorated={false} star={false} baseDelay={0.32} />
        <AnimatedPineTree x={1110} y={174} scale={0.62} tone="#104A2F" decorated={false} star={false} baseDelay={0.28} />
        <AnimatedPineTree x={1255} y={164} scale={0.82} tone="#0D3C26" decorated={false} star={false} baseDelay={0.15} />

        {/* Árboles protagonistas decorados que se arman pieza por pieza */}
        <AnimatedPineTree x={92} y={196} scale={1.0} tone="#125135" baseDelay={0.1} />
        <AnimatedPineTree x={252} y={204} scale={0.72} tone="#196643" baseDelay={0.36} />
        <AnimatedPineTree x={1186} y={204} scale={0.74} tone="#196643" baseDelay={0.4} />
        <AnimatedPineTree x={1350} y={198} scale={1.02} tone="#125135" baseDelay={0.16} />

        {/* Colina nevada principal sube suavemente */}
        <motion.g
          initial={{ y: 36, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <path
            d="M 0 192 Q 180 166 420 188 Q 720 214 1020 184 Q 1260 162 1440 186 L 1440 220 L 0 220 Z"
            fill="#F5F2EB"
          />
          <path
            d="M 0 202 Q 260 186 580 205 Q 920 222 1220 196 Q 1340 188 1440 196 L 1440 220 L 0 220 Z"
            fill="#E8EFEA"
            opacity="0.72"
          />
        </motion.g>

        {/* Regalos caen al pie de los árboles */}
        <AnimatedGiftBox x={136} y={206} w={26} h={20} color="#E21B3C" ribbon="#FFD166" delay={0.95} />
        <AnimatedGiftBox x={166} y={208} w={20} h={16} color="#D4AF37" ribbon="#155D3B" delay={1.08} />
        <AnimatedGiftBox x={1276} y={206} w={24} h={19} color="#D4AF37" ribbon="#E21B3C" delay={1.02} />
        <AnimatedGiftBox x={1304} y={209} w={28} h={22} color="#E21B3C" ribbon="#FFFFFF" delay={1.15} />
      </svg>
    </div>
  );
}
