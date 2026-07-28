'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Procedural Living Canvas Background
 * Layer a: Moving radial gradient mesh (#0A0E1A, #1A1040, saffron highlights)
 * Layer b: 300+ floating cosmic dust particles
 * Layer c: Rotating Ashok Chakra / Mandala geometric ring (3% opacity)
 * Layer d: Interactive mouse flashlight cursor glow
 */
export function BackgroundCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse tracker
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = e.clientX;
      mouseRef.current.targetY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Generate 300+ Cosmic Particles
    const PARTICLE_COUNT = 300;
    const particles = Array.from({ length: PARTICLE_COUNT }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.8 + 0.5,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.7 + 0.2,
      color: Math.random() > 0.3 ? '#FFFFFF' : '#FFD700', // White & Gold
    }));

    let rotationAngle = 0;

    const render = () => {
      animId = requestAnimationFrame(render);

      // Smooth mouse lerp
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

      // 1. Layer a: Moving Gradient Mesh
      const time = Date.now() * 0.0005;
      const gradX1 = width * 0.5 + Math.sin(time) * 200;
      const gradY1 = height * 0.5 + Math.cos(time * 0.8) * 150;

      const bgGradient = ctx.createRadialGradient(
        gradX1,
        gradY1,
        100,
        width * 0.5,
        height * 0.5,
        Math.max(width, height)
      );

      bgGradient.addColorStop(0, '#1A1040'); // Rich Indigo
      bgGradient.addColorStop(0.5, '#0A0E1A'); // Deep Navy
      bgGradient.addColorStop(1, '#05070D');

      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      // Saffron Mesh Accent Soft Glow
      const saffronGrad = ctx.createRadialGradient(
        width * 0.8 + Math.cos(time * 0.5) * 100,
        height * 0.2 + Math.sin(time * 0.7) * 100,
        50,
        width * 0.8,
        height * 0.2,
        600
      );
      saffronGrad.addColorStop(0, 'rgba(255, 107, 53, 0.12)');
      saffronGrad.addColorStop(1, 'rgba(255, 107, 53, 0)');
      ctx.fillStyle = saffronGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Layer d: Interactive Cursor Flashlight Radial Glow
      const flashlightGrad = ctx.createRadialGradient(
        mouseRef.current.x,
        mouseRef.current.y,
        0,
        mouseRef.current.x,
        mouseRef.current.y,
        400
      );
      flashlightGrad.addColorStop(0, 'rgba(0, 240, 255, 0.08)');
      flashlightGrad.addColorStop(0.5, 'rgba(255, 107, 53, 0.04)');
      flashlightGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = flashlightGrad;
      ctx.fillRect(0, 0, width, height);

      // 3. Layer c: Rotating Ashok Chakra / Mandala Ring (3% opacity)
      rotationAngle += 0.002;
      ctx.save();
      ctx.translate(width * 0.85, height * 0.5);
      ctx.rotate(rotationAngle);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      ctx.arc(0, 0, 220, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 160, 0, Math.PI * 2);
      ctx.stroke();

      // 24 Spokes (Ashok Chakra)
      for (let i = 0; i < 24; i++) {
        const spokeAngle = (i * Math.PI) / 12;
        ctx.beginPath();
        ctx.moveTo(Math.cos(spokeAngle) * 40, Math.sin(spokeAngle) * 40);
        ctx.lineTo(Math.cos(spokeAngle) * 220, Math.sin(spokeAngle) * 220);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Layer b: Floating Cosmic Particles (300+)
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
}

export function Background() {
  return <BackgroundCanvas />;
}
