'use client';

import { useEffect, useState, useRef } from 'react';

interface WatermarkItem {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  opacity: number;
  rotation: number;
  scale: number;
}

interface DynamicWatermarkProps {
  username: string;
  ip: string;
}

export default function DynamicWatermark({ username, ip }: DynamicWatermarkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const watermarksRef = useRef<WatermarkItem[]>([]);
  const animationRef = useRef<number>(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);

    const numWatermarks = Math.ceil(
      (window.innerWidth * window.innerHeight) / 80000
    );

    watermarksRef.current = Array.from({ length: numWatermarks }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      opacity: 0.03 + Math.random() * 0.04,
      rotation: (Math.random() - 0.5) * 0.3,
      scale: 0.8 + Math.random() * 0.4,
    }));

    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      const watermarkText = `${username} | ${ip}`;

      watermarksRef.current.forEach((wm) => {
        wm.x += wm.vx;
        wm.y += wm.vy;

        if (wm.x < -200) wm.x = dimensions.width + 100;
        if (wm.x > dimensions.width + 200) wm.x = -100;
        if (wm.y < -50) wm.y = dimensions.height + 50;
        if (wm.y > dimensions.height + 50) wm.y = -50;

        ctx.save();
        ctx.translate(wm.x, wm.y);
        ctx.rotate(wm.rotation);
        ctx.scale(wm.scale, wm.scale);
        ctx.font = '14px monospace';
        ctx.fillStyle = `rgba(255, 255, 255, ${wm.opacity})`;
        ctx.textAlign = 'center';
        ctx.fillText(watermarkText, 0, 0);
        ctx.restore();
      });

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [username, ip, dimensions]);

  if (!username || !ip) return null;

  return (
    <canvas
      ref={canvasRef}
      width={dimensions.width}
      height={dimensions.height}
      className="fixed inset-0 pointer-events-none z-[9999]"
      style={{
        pointerEvents: 'none',
      }}
    />
  );
}
