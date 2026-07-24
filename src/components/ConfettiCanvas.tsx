import { useEffect, useRef } from 'react';

// Global trigger functions for easy use anywhere
export function triggerConfetti() {
  window.dispatchEvent(new CustomEvent('app-confetti'));
}

export function triggerFireworks() {
  window.dispatchEvent(new CustomEvent('app-fireworks'));
}

export function triggerHearts() {
  window.dispatchEvent(new CustomEvent('app-hearts'));
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  type: 'confetti' | 'firework' | 'heart';
  shape?: 'rect' | 'circle';
  rotation?: number;
  rotationSpeed?: number;
}

const PASTEL_COLORS = [
  '#FFB7B2', // Pastel Pink
  '#FFDAC1', // Peach
  '#E2F0CB', // Mint Green
  '#B5EAD7', // Teal Mint
  '#C7CEEA', // Lavender
  '#FFC6FF', // Light Magenta
  '#BDB2FF', // Soft Indigo
  '#9BF6FF', // Sky Blue
  '#FDFFB6'  // Pastel Yellow
];

const HEART_COLORS = [
  '#FF85A2',
  '#F48FBF',
  '#FF7096',
  '#FF5C8A',
  '#EC4899',
  '#F472B6'
];

export default function ConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const createConfettiBurst = () => {
      const pCount = 80;
      const particles = particlesRef.current;
      
      // Spray from left and right corners
      // Left spray
      for (let i = 0; i < pCount / 2; i++) {
        particles.push({
          x: 0,
          y: canvas.height * 0.8,
          vx: 8 + Math.random() * 15,
          vy: -(12 + Math.random() * 15),
          size: 6 + Math.random() * 10,
          color: PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)],
          alpha: 1.0,
          decay: 0.005 + Math.random() * 0.008,
          type: 'confetti',
          shape: Math.random() > 0.5 ? 'rect' : 'circle',
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 10
        });
      }

      // Right spray
      for (let i = 0; i < pCount / 2; i++) {
        particles.push({
          x: canvas.width,
          y: canvas.height * 0.8,
          vx: -(8 + Math.random() * 15),
          vy: -(12 + Math.random() * 15),
          size: 6 + Math.random() * 10,
          color: PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)],
          alpha: 1.0,
          decay: 0.005 + Math.random() * 0.008,
          type: 'confetti',
          shape: Math.random() > 0.5 ? 'rect' : 'circle',
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 10
        });
      }
    };

    const createFireworksBurst = (customX?: number, customY?: number) => {
      const pCount = 60;
      const particles = particlesRef.current;
      const cx = customX ?? (canvas.width * 0.2 + Math.random() * canvas.width * 0.6);
      const cy = customY ?? (canvas.height * 0.2 + Math.random() * canvas.height * 0.3);
      const fireworkColor = PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)];

      for (let i = 0; i < pCount; i++) {
        const angle = (i * 2 * Math.PI) / pCount + (Math.random() - 0.5) * 0.2;
        const speed = 2 + Math.random() * 6;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3 + Math.random() * 4,
          color: fireworkColor,
          alpha: 1.0,
          decay: 0.01 + Math.random() * 0.015,
          type: 'firework'
        });
      }
    };

    const createHeartsBurst = () => {
      const pCount = 30;
      const particles = particlesRef.current;
      for (let i = 0; i < pCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: canvas.height + 20,
          vx: (Math.random() - 0.5) * 4,
          vy: -(3 + Math.random() * 6),
          size: 10 + Math.random() * 12,
          color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
          alpha: 1.0,
          decay: 0.004 + Math.random() * 0.006,
          type: 'heart',
          rotation: (Math.random() - 0.5) * 30
        });
      }
    };

    // Listen to custom window events
    window.addEventListener('app-confetti', createConfettiBurst);
    window.addEventListener('app-fireworks', () => createFireworksBurst());
    window.addEventListener('app-hearts', createHeartsBurst);

    // Animation Loop
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        if (p.type === 'confetti') {
          // Add gravity & air resistance
          p.vy += 0.25;
          p.vx *= 0.98;
          p.x += p.vx;
          p.y += p.vy;
          if (p.rotation !== undefined && p.rotationSpeed !== undefined) {
            p.rotation += p.rotationSpeed;
          }
        } else if (p.type === 'firework') {
          // Slow down and fall slightly
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.vy += 0.08;
          p.x += p.vx;
          p.y += p.vy;
        } else if (p.type === 'heart') {
          // Rise with wave/float effect
          p.x += p.vx + Math.sin(p.y / 30) * 0.5;
          p.y += p.vy;
        }

        p.alpha -= p.decay;

        // Remove dead particles
        if (p.alpha <= 0 || p.y > canvas.height + 50 || p.x < -50 || p.x > canvas.width + 50) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.type === 'confetti') {
          ctx.translate(p.x, p.y);
          ctx.rotate(((p.rotation ?? 0) * Math.PI) / 180);
          if (p.shape === 'rect') {
            ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size / 2, 0, 2 * Math.PI);
            ctx.fill();
          }
        } else if (p.type === 'firework') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, 2 * Math.PI);
          ctx.fill();
        } else if (p.type === 'heart') {
          ctx.translate(p.x, p.y);
          ctx.rotate(((p.rotation ?? 0) * Math.PI) / 180);
          const s = p.size / 2;
          ctx.beginPath();
          ctx.moveTo(0, s / 4);
          ctx.bezierCurveTo(0, -s / 2, -s, -s / 2, -s, s / 4);
          ctx.bezierCurveTo(-s, s, 0, s * 1.5, 0, s * 2);
          ctx.bezierCurveTo(0, s * 1.5, s, s, s, s / 4);
          ctx.bezierCurveTo(s, -s / 2, 0, -s / 2, 0, s / 4);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('app-confetti', createConfettiBurst);
      window.removeEventListener('app-fireworks', () => createFireworksBurst());
      window.removeEventListener('app-hearts', createHeartsBurst);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      style={{ mixBlendMode: 'screen' }}
      id="confetti-canvas"
    />
  );
}
