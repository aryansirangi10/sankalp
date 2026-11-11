'use client';

import React, { memo, useEffect, useRef } from 'react';

interface BackgroundCanvasProps {
  /** Pause rendering (e.g. while a full-screen 3D scene covers the background). */
  paused?: boolean;
}

const PARTICLE_COUNT = 140;
const FRAME_INTERVAL_MS = 1000 / 30; // the drift is slow; 30fps is visually identical
const CHAKRA_RADIUS = 220;
const FLASHLIGHT_RADIUS = 400;

/**
 * Procedural living background.
 *
 * Performance notes: gradients, the Ashok Chakra ring and the cursor glow are
 * pre-rendered once into offscreen canvases and composited with drawImage; particles
 * are batched into one path per colour; rendering is capped at 30fps and stops
 * completely when the tab is hidden, the component is paused, or the user prefers
 * reduced motion.
 */
export const BackgroundCanvas = memo(function BackgroundCanvas({ paused = false }: BackgroundCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  const resumeRef = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) resumeRef.current();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let background: HTMLCanvasElement | null = null;
    const mouse = { x: -FLASHLIGHT_RADIUS, y: -FLASHLIGHT_RADIUS, targetX: -FLASHLIGHT_RADIUS, targetY: -FLASHLIGHT_RADIUS };

    const makeCanvas = (w: number, h: number) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    };

    // Static gradient layers, rebuilt only on resize
    const buildBackground = () => {
      const c = makeCanvas(width, height);
      const g = c.getContext('2d')!;
      const base = g.createRadialGradient(width * 0.5, height * 0.5, 100, width * 0.5, height * 0.5, Math.max(width, height));
      base.addColorStop(0, '#1A1040');
      base.addColorStop(0.5, '#0A0E1A');
      base.addColorStop(1, '#05070D');
      g.fillStyle = base;
      g.fillRect(0, 0, width, height);

      const saffron = g.createRadialGradient(width * 0.8, height * 0.2, 50, width * 0.8, height * 0.2, 600);
      saffron.addColorStop(0, 'rgba(255, 107, 53, 0.12)');
      saffron.addColorStop(1, 'rgba(255, 107, 53, 0)');
      g.fillStyle = saffron;
      g.fillRect(0, 0, width, height);
      return c;
    };

    const chakra = (() => {
      const size = CHAKRA_RADIUS * 2 + 4;
      const c = makeCanvas(size, size);
      const g = c.getContext('2d')!;
      g.translate(size / 2, size / 2);
      g.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(0, 0, CHAKRA_RADIUS, 0, Math.PI * 2);
      g.moveTo(160, 0);
      g.arc(0, 0, 160, 0, Math.PI * 2);
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12;
        g.moveTo(Math.cos(a) * 40, Math.sin(a) * 40);
        g.lineTo(Math.cos(a) * CHAKRA_RADIUS, Math.sin(a) * CHAKRA_RADIUS);
      }
      g.stroke();
      return c;
    })();

    const flashlight = (() => {
      const size = FLASHLIGHT_RADIUS * 2;
      const c = makeCanvas(size, size);
      const g = c.getContext('2d')!;
      const grad = g.createRadialGradient(FLASHLIGHT_RADIUS, FLASHLIGHT_RADIUS, 0, FLASHLIGHT_RADIUS, FLASHLIGHT_RADIUS, FLASHLIGHT_RADIUS);
      grad.addColorStop(0, 'rgba(0, 240, 255, 0.08)');
      grad.addColorStop(0.5, 'rgba(255, 107, 53, 0.04)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return c;
    })();

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      background = buildBackground();
    };
    resize();

    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.5,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      gold: Math.random() <= 0.3,
    }));

    let rotation = 0;
    let animId: number | null = null;
    let lastFrame = 0;

    const drawParticles = (gold: boolean) => {
      ctx.beginPath();
      for (const p of particles) {
        if (p.gold !== gold) continue;
        ctx.moveTo(p.x + p.r, p.y);
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const draw = () => {
      if (background) ctx.drawImage(background, 0, 0);

      mouse.x += (mouse.targetX - mouse.x) * 0.1;
      mouse.y += (mouse.targetY - mouse.y) * 0.1;
      ctx.drawImage(flashlight, mouse.x - FLASHLIGHT_RADIUS, mouse.y - FLASHLIGHT_RADIUS);

      rotation += 0.004;
      ctx.save();
      ctx.translate(width * 0.85, height * 0.5);
      ctx.rotate(rotation);
      ctx.drawImage(chakra, -chakra.width / 2, -chakra.height / 2);
      ctx.restore();

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        else if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        else if (p.y > height) p.y = 0;
      }
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#FFFFFF';
      drawParticles(false);
      ctx.fillStyle = '#FFD700';
      drawParticles(true);
      ctx.globalAlpha = 1;
    };

    const shouldRun = () => !reducedMotion && !pausedRef.current && !document.hidden;

    const loop = (now: number) => {
      if (!shouldRun()) {
        animId = null;
        return;
      }
      animId = requestAnimationFrame(loop);
      if (now - lastFrame < FRAME_INTERVAL_MS) return;
      lastFrame = now;
      draw();
    };

    const start = () => {
      if (animId === null && shouldRun()) animId = requestAnimationFrame(loop);
    };
    resumeRef.current = start;

    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    };
    const handleResize = () => {
      resize();
      draw();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', start);

    draw(); // always paint one frame, even with reduced motion
    start();

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      resumeRef.current = () => {};
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', start);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 pointer-events-none z-0" />;
});
