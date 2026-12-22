import { useEffect, useRef } from 'react';

interface SnowfallCanvasProps {
  enabled?: boolean;
  density?: number;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  wobble: number;
  wobbleSpeed: number;
  layer: 0 | 1 | 2;
}

const HALO_STYLES = [
  'rgba(125, 211, 252, 0.22)',
  'rgba(125, 211, 252, 0.36)',
  'rgba(125, 211, 252, 0.52)',
] as const;

const CORE_STYLES = [
  'rgba(255, 255, 255, 0.48)',
  'rgba(255, 255, 255, 0.68)',
  'rgba(255, 255, 255, 0.90)',
] as const;

export function SnowfallCanvas({ enabled = true, density = 64 }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const effectiveCount = width < 768 ? Math.min(density, 40) : density;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize, { passive: true });

    const flakes: Flake[] = Array.from({ length: effectiveCount }, (_, idx) => {
      const layer = (idx % 3) as 0 | 1 | 2;
      const baseRadius = layer === 0 ? 1.1 : layer === 1 ? 1.85 : 2.6;
      const baseSpeed = layer === 0 ? 0.18 : layer === 1 ? 0.32 : 0.48;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 0.8 + baseRadius,
        speedY: Math.random() * 0.2 + baseSpeed,
        speedX: Math.random() * 0.14 - 0.04,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.008 + 0.004,
        layer,
      };
    });

    let lastTime = performance.now();

    const render = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        animationId = window.requestAnimationFrame(render);
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const frameScale = dt * 60;

      ctx.clearRect(0, 0, width, height);

      for (let layer = 0 as 0 | 1 | 2; layer < 3; layer = (layer + 1) as 0 | 1 | 2) {
        ctx.fillStyle = HALO_STYLES[layer];
        ctx.beginPath();
        for (const f of flakes) {
          if (f.layer !== layer) continue;
          f.wobble += f.wobbleSpeed * frameScale;
          f.y += f.speedY * frameScale;
          f.x += (f.speedX + Math.sin(f.wobble) * 0.2) * frameScale;

          if (f.y > height + 10) {
            f.y = -10;
            f.x = Math.random() * width;
          }
          if (f.x > width + 10) f.x = -10;
          if (f.x < -10) f.x = width + 10;

          ctx.moveTo(f.x + f.r, f.y);
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        }
        ctx.fill();

        ctx.fillStyle = CORE_STYLES[layer];
        ctx.beginPath();
        for (const f of flakes) {
          if (f.layer !== layer) continue;
          const coreR = f.r * 0.6;
          ctx.moveTo(f.x + coreR, f.y);
          ctx.arc(f.x, f.y, coreR, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [enabled, density]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-20 h-full w-full will-change-transform"
    />
  );
}
