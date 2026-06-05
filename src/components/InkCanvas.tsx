import { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}

export default function InkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<Point[]>([]);
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // 尊重用户的 prefers-reduced-motion 偏好
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const handleMouseMove = (e: MouseEvent) => {
      const point: Point = {
        x: e.clientX,
        y: e.clientY,
        vx: 0,
        vy: 0,
        age: 0
      };

      if (pointsRef.current.length > 0) {
        const last = pointsRef.current[pointsRef.current.length - 1];
        point.vx = point.x - last.x;
        point.vy = point.y - last.y;
      }

      pointsRef.current.push(point);

      if (pointsRef.current.length > 200) {
        pointsRef.current.shift();
      }
    };

    const handleMouseLeave = () => {
      pointsRef.current = [];
    };

    const animate = (time: number) => {
      const deltaTime = time - lastTimeRef.current;
      lastTimeRef.current = time;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const now = Date.now();
      const maxAge = 1200;

      pointsRef.current = pointsRef.current.filter(p => {
        p.age += deltaTime;
        return p.age < maxAge;
      });

      if (pointsRef.current.length > 1) {
        ctx.beginPath();
        ctx.moveTo(pointsRef.current[0].x, pointsRef.current[0].y);

        for (let i = 1; i < pointsRef.current.length - 1; i++) {
          const p0 = pointsRef.current[i - 1];
          const p1 = pointsRef.current[i];
          const p2 = pointsRef.current[i + 1];

          const cpx = p1.x;
          const cpy = p1.y;
          const x2 = (p1.x + p2.x) / 2;
          const y2 = (p1.y + p2.y) / 2;

          ctx.quadraticCurveTo(cpx, cpy, x2, y2);
        }

        const last = pointsRef.current[pointsRef.current.length - 1];
        ctx.lineTo(last.x, last.y);

        const avgSpeed = pointsRef.current.reduce((sum, p) => {
          return sum + Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        }, 0) / pointsRef.current.length;

        const baseWidth = Math.max(1.5, Math.min(4, 3 - avgSpeed * 0.15));

        const gradient = ctx.createLinearGradient(
          pointsRef.current[0].x,
          pointsRef.current[0].y,
          last.x,
          last.y
        );

        const ageFactor = Math.max(0, 1 - pointsRef.current[pointsRef.current.length - 1].age / maxAge);

        gradient.addColorStop(0, `rgba(40, 40, 40, ${0.25 * ageFactor})`);
        gradient.addColorStop(0.3, `rgba(30, 30, 30, ${0.45 * ageFactor})`);
        gradient.addColorStop(0.7, `rgba(35, 35, 35, ${0.4 * ageFactor})`);
        gradient.addColorStop(1, `rgba(45, 45, 45, ${0.15 * ageFactor})`);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = baseWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        if (pointsRef.current.length < 30) {
          ctx.fillStyle = `rgba(30, 30, 30, ${0.5 * ageFactor})`;
          pointsRef.current.forEach((p, i) => {
            const pointAge = p.age / maxAge;
            const alpha = (1 - pointAge) * 0.6;
            if (alpha > 0) {
              ctx.beginPath();
              ctx.arc(p.x, p.y, 2.5 * (1 - pointAge * 0.5), 0, Math.PI * 2);
              ctx.fill();
            }
          });
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      style={{ mixBlendMode: 'multiply' }}
    />
  );
}
