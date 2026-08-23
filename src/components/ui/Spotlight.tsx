'use client';
import { useState, useEffect } from 'react';

export default function Spotlight() {
  const [pos, setPos] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    const move = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', move, { passive: true });
    return () => window.removeEventListener('mousemove', move);
  }, []);

  return (
    <div
      className="spotlight"
      style={{
        background: `radial-gradient(700px circle at ${pos.x}px ${pos.y}px, rgba(232,71,44,0.055), rgba(120,40,200,0.025) 40%, transparent 65%)`,
      }}
    />
  );
}
