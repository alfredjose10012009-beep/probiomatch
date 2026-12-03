import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useBioStore } from '../../store/useBioStore';

const WAVE_LAYERS = [
  { baseY: 0.24, amp: 48, freq: 0.0022, speed: 0.42, phase: 0.4, c1: 'rgba(221,214,254,0.56)', c2: 'rgba(207,250,254,0.22)' },
  { baseY: 0.52, amp: 56, freq: 0.0018, speed: -0.35, phase: 2.1, c1: 'rgba(204,251,241,0.48)', c2: 'rgba(221,214,254,0.28)' },
  { baseY: 0.78, amp: 42, freq: 0.0026, speed: 0.28, phase: 4.0, c1: 'rgba(254,243,199,0.45)', c2: 'rgba(207,250,254,0.26)' },
];

function paintRadialGlow(ctx: CanvasRenderingContext2D, w: number, h: number, cx: number, cy: number, color: string) {
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.46);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

export function FluidCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fluidMotion = useBioStore((s) => s.settings.fluidMotion);
  const { reducedMotion } = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let animId = 0;
    let pointerX = window.innerWidth * 0.45;
    let pointerY = window.innerHeight * 0.4;
    let targetX = pointerX;
    let targetY = pointerY;
    let isVisible = document.visibilityState === 'visible';
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);
      const baseGrad = ctx.createLinearGradient(0, 0, width, height);
      baseGrad.addColorStop(0, '#F5F4FA');
      baseGrad.addColorStop(0.5, '#F8FAFC');
      baseGrad.addColorStop(1, '#F6F5FB');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);

      paintRadialGlow(ctx, width, height, width * 0.14, height * 0.16, 'rgba(221,214,254,0.58)');
      paintRadialGlow(ctx, width, height, width * 0.48, height * 0.44, 'rgba(204,251,241,0.48)');
      paintRadialGlow(ctx, width, height, width * 0.86, height * 0.82, 'rgba(254,243,199,0.52)');

      const scale = reducedMotion || fluidMotion === 'off' ? 0 : fluidMotion === 'dynamic' ? 1.5 : 0.75;
      if (scale > 0) {
        pointerX += (targetX - pointerX) * 0.05;
        pointerY += (targetY - pointerY) * 0.05;
      }

      for (const layer of WAVE_LAYERS) {
        ctx.beginPath();
        const baseY = height * layer.baseY;
        ctx.moveTo(0, height);
        ctx.lineTo(0, baseY);
        const step = Math.max(24, Math.floor(width / 36));
        for (let x = 0; x <= width + step; x += step) {
          const distX = Math.abs(x - pointerX);
          const pull = scale > 0 ? Math.exp(-(distX * distX) / (2 * 240 * 240)) * ((pointerY - baseY) * 0.08) * scale : 0;
          const waveY = Math.sin(x * layer.freq + timeSec * layer.speed * scale + layer.phase) * layer.amp * (scale > 0 ? 1 : 0.5)
            + Math.cos(x * layer.freq * 0.6 - timeSec * 0.22 * scale) * 18 + pull;
          ctx.lineTo(x, baseY + waveY);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        const wg = ctx.createLinearGradient(0, baseY - 60, width, height);
        wg.addColorStop(0, layer.c1);
        wg.addColorStop(1, layer.c2);
        ctx.fillStyle = wg;
        ctx.fill();
      }
    };

    const onMove = (e: PointerEvent) => { targetX = e.clientX; targetY = e.clientY; };
    const onVis = () => { isVisible = document.visibilityState === 'visible'; };
    resize();
    drawFrame(0);

    const staticMode = reducedMotion || fluidMotion === 'off';
    const loop = (now: number) => {
      if (isVisible && !staticMode) drawFrame(now * 0.001);
      animId = window.requestAnimationFrame(loop);
    };

    if (!staticMode) {
      window.addEventListener('pointermove', onMove, { passive: true });
      animId = window.requestAnimationFrame(loop);
    }
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVis);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [fluidMotion, reducedMotion]);

  return <canvas ref={canvasRef} data-fluid-canvas="true" aria-hidden="true" className="fixed inset-0 pointer-events-none z-0" />;
}
