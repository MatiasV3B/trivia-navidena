import { useEffect, useRef } from 'react';
import { holidayAudio } from '../lib/audio';

const COLORS = ['#FFD166', '#FF3B5C', '#38D39F', '#FFFFFF', '#60A5FA', '#FFA602'];

interface ConfettiCanvasProps {
  burstTrigger?: number;
  withFireworks?: boolean;
  withSound?: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
}

export function ConfettiCanvas({
  burstTrigger = 0,
  withFireworks = true,
  withSound = false,
}: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);

  const launchRocket = (width: number, height: number) => {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    rocketsRef.current.push({
      x: width * (0.14 + Math.random() * 0.72),
      y: height + 10,
      vx: (Math.random() - 0.5) * 2.8,
      vy: -(9.5 + Math.random() * 4.5),
      targetY: height * (0.14 + Math.random() * 0.34),
      color,
      trail: [],
    });
  };

  useEffect(() => {
    if (!withFireworks || burstTrigger <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    launchRocket(canvas.width, canvas.height);
    launchRocket(canvas.width, canvas.height);
    launchRocket(canvas.width, canvas.height);
  }, [burstTrigger, withFireworks]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const pieces = Array.from({ length: 160 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      w: 7 + Math.random() * 7,
      h: 10 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 2.8,
      vy: 2.3 + Math.random() * 3.6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.14,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));

    if (withFireworks) {
      launchRocket(canvas.width, canvas.height);
      launchRocket(canvas.width, canvas.height);
      launchRocket(canvas.width, canvas.height);
    }

    const fireworkInterval = withFireworks
      ? window.setInterval(() => {
          launchRocket(canvas.width, canvas.height);
        }, 780)
      : null;

    const explode = (x: number, y: number, baseColor: string) => {
      if (withSound) {
        holidayAudio.playFireworkPop();
      }
      const count = 56;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 2.2 + Math.random() * 5.8;
        const color = i % 4 === 0 ? '#FFFFFF' : baseColor;
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.014,
          size: 2.2 + Math.random() * 2.4,
          color,
        });
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Confeti 3D metálico
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.rot));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      // Cohetes y chispas aditivas
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.12;

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          ctx.globalAlpha = (t + 1) / r.trail.length * 0.7;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        if (r.y <= r.targetY || r.vy >= -1) {
          explode(r.x, r.y, r.color);
          rocketsRef.current.splice(i, 1);
        }
      }

      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const s = sparksRef.current[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.08;
        s.vx *= 0.985;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparksRef.current.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => {
      if (fireworkInterval) window.clearInterval(fireworkInterval);
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [withFireworks, withSound]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 5,
      }}
    />
  );
}
