'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Marcellus } from 'next/font/google';
import { getPublicStoreSettings, FestiveThemeId } from '@/lib/api';
import { ART, ROCKET, CHRISTMAS } from './festiveArt';

const display = Marcellus({ subsets: ['latin'], weight: '400' });

type Theme = Exclude<FestiveThemeId, 'none'>;
type Kind = 'snow' | 'petal' | 'heart' | 'coin' | 'confetti';

const THEMES: Record<Theme, { colors: string[]; greeting: string; fall?: Kind; fireworks?: boolean; diyas?: boolean }> = {
  diwali: { colors: ['#D97706', '#F59E0B', '#BE123C'], greeting: 'Happy Diwali', fireworks: true, diyas: true },
  new_year: { colors: ['#B8860B', '#D4AF37', '#64748B'], greeting: 'Happy New Year', fireworks: true, fall: 'confetti' },
  pongal: { colors: ['#D97706', '#F59E0B', '#15803D'], greeting: 'Happy Pongal', fall: 'petal' },
  valentines: { colors: ['#BE185D', '#E11D48', '#F472B6'], greeting: 'With love, this Valentine’s', fall: 'heart' },
  akshaya_tritiya: { colors: ['#CA8A04', '#EAB308'], greeting: 'Happy Akshaya Tritiya', fall: 'coin' },
  navratri: { colors: ['#7E22CE', '#D97706', '#BE123C'], greeting: 'Happy Navratri', fall: 'petal' },
  wedding: { colors: ['#E8A0A8', '#C98B93', '#D4AF37'], greeting: 'The wedding season is here', fall: 'petal' },
  christmas: { colors: ['#7B93AD', '#A9BED3'], greeting: 'Merry Christmas', fall: 'snow' },
};

interface Flake { x: number; y: number; z: number; phase: number; spin: number; color: string }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; color: string }
interface Rocket { x: number; y: number; vy: number; peak: number; color: string }

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function drawShape(ctx: CanvasRenderingContext2D, kind: Kind, s: number) {
  ctx.beginPath();
  if (kind === 'confetti') {
    ctx.rect(-s * 0.35, -s, s * 0.7, s * 2);
  } else if (kind === 'snow') {
    ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2);
  } else if (kind === 'petal') {
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s, -s * 0.4, s * 0.6, s * 0.8, 0, s);
    ctx.bezierCurveTo(-s * 0.6, s * 0.8, -s, -s * 0.4, 0, -s);
  } else if (kind === 'heart') {
    ctx.moveTo(0, s * 0.8);
    ctx.bezierCurveTo(-s * 1.4, -s * 0.1, -s * 0.6, -s, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.6, -s, s * 1.4, -s * 0.1, 0, s * 0.8);
  } else {
    ctx.arc(0, 0, s * 0.75, 0, Math.PI * 2);
  }
  ctx.fill();
  if (kind === 'coin') {
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawDiya(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  const flicker = 1 + Math.sin(t * 11 + x) * 0.08 + Math.sin(t * 23 + x * 2) * 0.05;
  const glow = ctx.createRadialGradient(x, y - 14, 1, x, y - 14, 34 * flicker);
  glow.addColorStop(0, 'rgba(251,191,36,0.55)');
  glow.addColorStop(1, 'rgba(251,191,36,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 40, y - 54, 80, 80);

  const lean = Math.sin(t * 3 + x) * 2;
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(x + lean, y - 8 - 18 * flicker);
  ctx.quadraticCurveTo(x + 7, y - 10, x, y - 6);
  ctx.quadraticCurveTo(x - 7, y - 10, x + lean, y - 8 - 18 * flicker);
  ctx.fill();

  ctx.fillStyle = '#9A3412';
  ctx.beginPath();
  ctx.moveTo(x - 17, y - 5);
  ctx.quadraticCurveTo(x, y + 18, x + 17, y - 5);
  ctx.closePath();
  ctx.fill();
}

// Fixed decoration that gives a festival its own silhouette
function drawSignature(ctx: CanvasRenderingContext2D, theme: Theme, w: number, t: number) {
  const dot = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.save();
  if (theme === 'christmas') {
    // Twinkling string lights
    const colors = ['#DC2626', '#D4AF37', '#15803D', '#2563EB'];
    for (let x = 12, i = 0; x < w; x += 34, i++) {
      const y = 8 + Math.abs(Math.sin(x / 70)) * 16;
      ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(t * 2 + i));
      dot(x, y, 5, colors[i % colors.length]);
    }
  } else if (theme === 'navratri' || theme === 'pongal') {
    // Navratri: turning mandalas in both corners. Pongal: rising sun.
    const corners = theme === 'navratri' ? [0, w] : [w];
    ctx.globalAlpha = 0.45;
    for (const cx of corners) {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + t * 0.15;
        ctx.strokeStyle = i % 2 ? '#D97706' : theme === 'navratri' ? '#7E22CE' : '#F59E0B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 36, Math.sin(a) * 36);
        ctx.lineTo(cx + Math.cos(a) * 80, Math.sin(a) * 80);
        ctx.stroke();
        if (theme === 'navratri') dot(cx + Math.cos(a) * 90, Math.sin(a) * 90, 4, '#BE123C');
      }
      if (theme === 'pongal') dot(cx, 0, 32, '#F59E0B');
    }
  }
  ctx.restore();
}

// New Year: clock on the visitor's time, popping bottle, sparkling year
function drawNewYear(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const k = w < 640 ? 0.65 : 1;
  const now = new Date();
  const year = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  ctx.save();
  ctx.lineCap = 'round';

  // Clock (bottom left), so its hands meet at twelve at midnight
  ctx.translate(60 * k, h - 60 * k);
  ctx.scale(k, k);
  ctx.fillStyle = '#FFFBEB';
  ctx.strokeStyle = '#B8860B';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const minutes = now.getMinutes() + now.getSeconds() / 60;
  const hand = (turn: number, length: number, width: number) => {
    const a = turn * Math.PI * 2 - Math.PI / 2;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * length, Math.sin(a) * length);
    ctx.stroke();
  };
  ctx.strokeStyle = '#1F2937';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38);
    ctx.stroke();
  }
  hand(((now.getHours() % 12) + minutes / 60) / 12, 20, 4);
  hand(minutes / 60, 31, 2.5);
  ctx.restore();

  // Champagne bottle (bottom right): cork and spray every 6 seconds
  ctx.save();
  ctx.translate(w - 50 * k, h - 10);
  ctx.scale(k, k);
  ctx.rotate(-0.45);
  ctx.fillStyle = '#14532D';
  ctx.fillRect(-18, -70, 36, 70);
  ctx.fillRect(-7, -105, 14, 37);
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(-18, -48, 36, 24);
  ctx.fillRect(-7, -105, 14, 14);
  const pop = t % 6;
  if (pop < 1.6) {
    ctx.globalAlpha = 1 - pop / 1.6;
    ctx.fillStyle = '#92400E';
    ctx.fillRect(-6, -118 - pop * 200, 12, 14);
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 ? '#D4AF37' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(((i % 8) - 3.5) * pop * 24, -108 - pop * (90 + (i % 5) * 22) + pop * pop * 70, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Gold year with twinkles (bottom centre)
  ctx.save();
  ctx.font = `bold ${54 * k}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#B8860B';
  ctx.fillText(String(year), w / 2, h - 18);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const x = w / 2 + (i - 2.5) * 30 * k;
    const y = h - 18 - (i % 2 ? 48 : 8) * k;
    const r = Math.max(0, Math.sin(t * 3 + i * 2)) * 8 * k;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x + r, y);
    ctx.moveTo(x, y - r);
    ctx.lineTo(x, y + r);
    ctx.stroke();
  }
  ctx.restore();
}

// Centrepiece, movement and finishing touch for the other festivals
function drawScene(ctx: CanvasRenderingContext2D, theme: Theme, w: number, h: number, t: number, img: HTMLImageElement) {
  const k = w < 640 ? 0.6 : 1;
  const TAU = Math.PI * 2;
  const dot = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  };
  const line = (points: number[][], color: string, width: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  };
  const art = (x: number, y: number, size: number) => {
    if (img.complete) ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
  };
  const at = (x: number, y: number, draw: () => void) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    draw();
    ctx.restore();
  };

  if (theme === 'diwali') {
    // Rangoli, spinning chakkar, toran
    at(70 * k, h - 110 * k, () => {
      ['#BE123C', '#F59E0B', '#7E22CE', '#15803D'].forEach((color, ring) => {
        const n = 16 - ring * 3;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU;
          dot(Math.cos(a) * (52 - ring * 14), Math.sin(a) * (52 - ring * 14), 7 - ring, color);
        }
      });
    });
    at(w - 70 * k, h - 100 * k, () => {
      for (let i = 0; i < 40; i++) {
        const a = i * 0.45 + t * 9;
        dot(Math.cos(a) * i * 1.3, Math.sin(a) * i * 0.6, 2.5, i % 2 ? '#F59E0B' : '#D97706');
      }
    });
    for (let x = 10, i = 0; x < w; x += 26, i++) {
      dot(x, 9 + Math.sin(i) * 2, 7, i % 2 ? '#FACC15' : '#EA580C');
      if (i % 2) line([[x, 16], [x + Math.sin(t * 2 + i) * 3, 38]], '#15803D', 7);
    }
  } else if (theme === 'pongal') {
    // Boiling pot, kites, sugarcane
    at(w / 2, h - 50 * k, () => {
      art(0, 0, 100);
      for (let i = 0; i < 12; i++) {
        const p = (t * 0.7 + i / 12) % 1;
        dot((i - 5.5) * 5 * (1 + p), -32 + p * p * 60 - p * 30, 6 * (1 - p) + 2, '#FDF6E3');
      }
    });
    ['#BE123C', '#15803D', '#7E22CE'].forEach((color, i) => {
      const x = ((t * (18 + i * 7) + i * w * 0.33) % (w + 80)) - 40;
      const y = h * (0.12 + i * 0.08) + Math.sin(t * 1.5 + i) * 12;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - 20 * k);
      ctx.lineTo(x + 16 * k, y);
      ctx.lineTo(x, y + 20 * k);
      ctx.lineTo(x - 16 * k, y);
      ctx.fill();
      line([[x, y + 20 * k], [x - 8, y + 34 * k], [x - 4, y + 48 * k]], color, 1.5);
    });
    for (const x of [14, w - 14]) {
      for (const offset of [-7, 7]) {
        line([[x + offset, h], [x + offset * 1.6, h - 150 * k]], '#65A30D', 7 * k);
        for (let y = 30; y < 150; y += 30) line([[x + offset - 5, h - y * k], [x + offset + 5, h - y * k]], '#3F6212', 2);
        line([[x + offset * 1.6, h - 150 * k], [x + offset * 4, h - 185 * k]], '#15803D', 3);
      }
    }
  } else if (theme === 'valentines') {
    // Bouquet, heart balloons, one arrow across
    at(65 * k, h - 60 * k, () => {
      for (const x of [-25, 0, 25]) line([[x, -20], [0, 45]], '#15803D', 4);
      art(-28, -20, 52);
      art(28, -20, 52);
      art(0, -38, 60);
      line([[-14, 22], [14, 22]], '#D4AF37', 8);
    });
    for (let i = 0; i < 3; i++) {
      const x = w - (40 + i * 34) * k;
      const y = h - ((t * 30 + i * h * 0.3) % (h + 120));
      line([[x, y + 16], [x + Math.sin(t * 2 + i) * 8, y + 60]], '#9F1239', 1);
      at(x, y, () => {
        ctx.fillStyle = i % 2 ? '#F472B6' : '#E11D48';
        drawShape(ctx, 'heart', 22);
      });
    }
    if (t > 1 && t < 5) {
      const x = ((t - 1) / 4) * (w + 120) - 60;
      const y = h * 0.3 - Math.sin(((t - 1) / 4) * Math.PI) * 60;
      line([[x - 50, y], [x, y]], '#B8860B', 3);
      line([[x - 10, y - 8], [x, y], [x - 10, y + 8]], '#B8860B', 3);
      line([[x - 58, y - 8], [x - 48, y], [x - 58, y + 8]], '#BE185D', 3);
    }
  } else if (theme === 'akshaya_tritiya') {
    // Overflowing kalash, gold shimmer, lotus
    at(w - 65 * k, h - 55 * k, () => {
      art(0, 0, 110);
      for (let i = 0; i < 14; i++) {
        const p = (t * 0.6 + i / 14) % 1;
        dot((i % 2 ? 1 : -1) * (12 + p * (30 + (i % 4) * 8)), -20 + p * p * 75 - p * 25, 6, '#D4AF37');
      }
    });
    at(70 * k, h - 30 * k, () => {
      for (const a of [-1.2, -0.6, 0.6, 1.2, -0.25, 0.25, 0]) {
        ctx.save();
        ctx.rotate(a);
        ctx.translate(0, -30);
        ctx.fillStyle = Math.abs(a) > 0.5 ? '#DB2777' : '#F9A8D4';
        drawShape(ctx, 'petal', 30);
        ctx.restore();
      }
    });
    const x = ((t * 260) % (w * 2)) - w * 0.5;
    const shine = ctx.createLinearGradient(x - 120, 0, x + 120, 0);
    shine.addColorStop(0, 'rgba(212,175,55,0)');
    shine.addColorStop(0.5, 'rgba(250,204,21,0.9)');
    shine.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, w, 7);
  } else if (theme === 'navratri') {
    // Garba dancers, clashing sticks, lamp pot
    const beat = Math.sin(t * 4);
    [-1, 1].forEach((side) => {
      at(70 * k + side * 32 * k, h - 10, () => {
        ctx.scale(-side, 1);
        ctx.rotate(beat * 0.08);
        ctx.fillStyle = side < 0 ? '#BE123C' : '#7E22CE';
        ctx.beginPath();
        ctx.moveTo(0, -55);
        ctx.lineTo(28 + beat * 5, 0);
        ctx.lineTo(-28 + beat * 5, 0);
        ctx.fill();
        line([[-22, -6], [22, -6]], '#FACC15', 4);
        line([[0, -55], [0, -75]], '#D97706', 12);
        dot(0, -88, 11, '#C68642');
        line([[0, -70], [20, -68], [34, -84 - beat * 14]], '#C68642', 5);
        line([[28, -76 - beat * 14], [42, -100 - beat * 14]], '#F59E0B', 4);
      });
    });
    art(w / 2, 60 * k, 56 * k + Math.max(0, beat) * 10);
    at(w - 55 * k, h - 40 * k, () => {
      dot(0, 0, 36, '#9A3412');
      for (let i = -2; i <= 2; i++) dot(i * 13, 4, 4, '#FDE68A');
      line([[-18, -33], [18, -33]], '#B45309', 9);
      ctx.fillStyle = '#F59E0B';
      ctx.translate(0, -52 - Math.sin(t * 12) * 2);
      drawShape(ctx, 'petal', 14);
    });
  } else if (theme === 'wedding') {
    // Floral mandap arch at the screen edges, shehnai
    const flower = (x: number, y: number, i: number) => {
      dot(x, y, 9 * k, i % 3 ? '#E8A0A8' : '#FFF1F2');
      dot(x, y, 3 * k, '#D4AF37');
    };
    for (const x of [10, w - 10]) {
      line([[x, h], [x, 40]], '#B8860B', 7 * k);
      for (let y = h - 20, i = 0; y > 50; y -= 34, i++) flower(x + Math.sin(i) * 4, y, i);
    }
    for (let i = 0; i <= 24; i++) flower((i / 24) * w, 42 - Math.sin((i / 24) * Math.PI) * 30, i);
    at(75 * k, h - 45 * k, () => {
      ctx.rotate(-0.35);
      ctx.fillStyle = '#7C2D12';
      ctx.beginPath();
      ctx.moveTo(-55, -4);
      ctx.lineTo(35, -10);
      ctx.lineTo(60, -22);
      ctx.lineTo(60, 22);
      ctx.lineTo(35, 10);
      ctx.lineTo(-55, 4);
      ctx.fill();
      line([[60, -22], [60, 22]], '#D4AF37', 7);
      for (let i = 0; i < 5; i++) dot(-30 + i * 14, 0, 2.5, '#FDE68A');
    });
  }
}

export default function FestiveOverlay() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [theme, setTheme] = useState<FestiveThemeId>('none');
  const [intensity, setIntensity] = useState<'subtle' | 'festive'>('subtle');
  const [greet, setGreet] = useState(false);
  const [activeBurst, setActiveBurst] = useState(false);
  const isHome = pathname === '/';
  const hidden = !isHome;

  const fetchTheme = useCallback(() => {
    getPublicStoreSettings()
      .then((res) => {
        if (res.success && res.data?.festiveTheme) {
          setTheme(res.data.festiveTheme.activeTheme || 'none');
          setIntensity(res.data.festiveTheme.intensity || 'subtle');
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchTheme();
    window.addEventListener('festive-theme-updated', fetchTheme);
    return () => window.removeEventListener('festive-theme-updated', fetchTheme);
  }, [fetchTheme]);

  // Run festive animation + greeting for 6 seconds on Home Page entry/refresh, then disappear
  useEffect(() => {
    if (theme === 'none' || hidden) {
      setGreet(false);
      setActiveBurst(false);
      return;
    }
    setGreet(true);
    setActiveBurst(true);
    const timer = setTimeout(() => {
      setGreet(false);
      setActiveBurst(false);
    }, 6000);
    return () => {
      clearTimeout(timer);
      setGreet(false);
      setActiveBurst(false);
    };
  }, [theme, hidden]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || theme === 'none' || hidden || !activeBurst || reduceMotion) return;
    const cfg = THEMES[theme];
    if (!cfg) return;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const pick = () => cfg.colors[Math.floor(Math.random() * cfg.colors.length)];
    const count = Math.round((intensity === 'festive' ? 45 : 22) * (w < 640 ? 0.6 : 1));
    const flakes: Flake[] = cfg.fall
      ? Array.from({ length: count }, () => ({
          x: rand(0, w), y: rand(-h, 0), z: rand(0.4, 1.3),
          phase: rand(0, 6.28), spin: rand(0.8, 2.2), color: pick(),
        }))
      : [];
    const load = (src: string) => Object.assign(new Image(), { src });
    const rocketImg = load(ROCKET);
    const art = ART[theme].map(load);
    const tree = load(CHRISTMAS.tree);
    const bell = load(CHRISTMAS.bell);
    const santa = load(CHRISTMAS.santa);
    const heroCount = w < 640 ? 3 : 6;
    // Hero pieces stay near the side edges so they don't cover content
    const heroes = Array.from({ length: heroCount }, (_, i) => ({
      side: i % 2, inset: rand(0.02, 0.09), y: (i / heroCount) * h,
      size: rand(34, 52), phase: rand(0, 6.28), img: art[i % art.length],
    }));
    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];
    let nextRocket = 0.2;
    let t = 0;
    let last = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      t += dt;
      ctx.clearRect(0, 0, w, h);

      // Falling pieces: depth sets size and speed, wind gusts, 3D tumbling
      const wind = Math.sin(t * 0.35) * 25 + Math.sin(t * 0.9) * 10;
      const rising = cfg.fall === 'heart';
      for (const f of flakes) {
        const speed = (cfg.fall === 'coin' ? 110 : 55) * f.z;
        f.y += (rising ? -speed : speed) * dt;
        f.x += (wind * f.z + Math.sin(t * f.spin + f.phase) * 22) * dt;
        if (f.y > h + 20 || (rising && f.y < -h * 0.2)) {
          f.y = rising ? h + 20 : -20;
          f.x = rand(0, w);
        }
        f.x = (f.x + w) % w;
        ctx.save();
        ctx.translate(f.x, f.y);
        if (cfg.fall === 'petal' || cfg.fall === 'coin' || cfg.fall === 'confetti') {
          ctx.rotate(cfg.fall === 'coin' ? 0 : Math.sin(t * f.spin + f.phase));
          ctx.scale(Math.max(0.15, Math.abs(Math.cos(t * f.spin * 1.6 + f.phase))), 1);
        }
        ctx.globalAlpha = Math.min(0.9, 0.35 + f.z * 0.45);
        ctx.fillStyle = f.color;
        drawShape(ctx, cfg.fall!, 8 * f.z);
        ctx.restore();
      }

      // Fireworks: frequent for the first few seconds, then occasional
      if (cfg.fireworks && t > nextRocket) {
        rockets.push({ x: rand(w * 0.1, w * 0.9), y: h, vy: -Math.sqrt(2 * 260 * h * 0.8), peak: rand(h * 0.15, h * 0.4), color: pick() });
        nextRocket = t + (t < 5 ? rand(0.4, 0.8) : intensity === 'festive' ? rand(2, 4) : rand(6, 10));
      }
      rockets = rockets.filter((r) => {
        r.vy += 260 * dt;
        r.y += r.vy * dt;
        ctx.globalAlpha = 0.8;
        // Rocket art is Diwali only; New Year shows a light streak
        if (theme === 'diwali' && rocketImg.complete) {
          ctx.drawImage(rocketImg, r.x - 18, r.y - 4, 36, 36);
        } else {
          ctx.fillStyle = r.color;
          ctx.fillRect(r.x - 1, r.y, 2, 14);
        }
        if (r.y > r.peak && r.vy < 0) return true;
        for (let i = 0; i < 70; i++) {
          const a = rand(0, Math.PI * 2);
          const v = Math.sqrt(Math.random()) * 210;
          sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.9, 1.6), color: r.color });
        }
        return false;
      });
      sparks = sparks.filter((s) => {
        const drag = Math.exp(-1.6 * dt);
        s.vx *= drag;
        s.vy = s.vy * drag + 110 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) return false;
        ctx.globalAlpha = Math.min(1, s.life);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.07, s.y - s.vy * 0.07);
        ctx.stroke();
        return true;
      });

      ctx.globalAlpha = 0.9;
      for (const p of heroes) {
        p.y += 22 * dt;
        if (p.y > h + 60) p.y = -60;
        if (!p.img.complete) continue;
        const inset = w * p.inset + p.size / 2;
        ctx.save();
        ctx.translate(p.side ? w - inset : inset, p.y);
        ctx.rotate(Math.sin(t * 1.2 + p.phase) * 0.18);
        ctx.shadowColor = 'rgba(120,85,20,0.35)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      drawSignature(ctx, theme, w, t);
      drawScene(ctx, theme, w, h, t, art[0]);
      if (theme === 'christmas') {
        const size = w < 640 ? 72 : 130;
        // Tree bottom left, one Santa bottom right with a gentle bob
        if (tree.complete) ctx.drawImage(tree, 8, h - size - 8, size, size);
        if (santa.complete) {
          ctx.drawImage(santa, w - size - 8, h - size * 0.9 + Math.sin(t * 2) * 4, size * 0.9, size * 0.9);
        }
        // Swinging bells below the string lights
        for (const x of [w * 0.04 + 16, w * 0.96 - 16]) {
          if (!bell.complete) continue;
          ctx.save();
          ctx.translate(x, 22);
          ctx.rotate(Math.sin(t * 2.4 + x) * 0.3);
          ctx.drawImage(bell, -22, 0, 44, 44);
          ctx.restore();
        }
      }
      if (cfg.diyas) {
        const n = w < 640 ? 4 : 9;
        for (let i = 0; i < n; i++) drawDiya(ctx, ((i + 0.5) * w) / n, h - 14, t);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, w, h);
    };
  }, [theme, intensity, hidden, activeBurst, reduceMotion]);

  if (hidden || theme === 'none' || !THEMES[theme]) return null;

  const { colors, greeting } = THEMES[theme];
  const now = new Date();
  const year = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  const text = theme === 'new_year' ? `${greeting} ${year}` : greeting;
  const badgeIcon = ART[theme]?.[0];

  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-[45] overflow-hidden">
      {activeBurst && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}
      {/* Always-on Subtle Top Festive Shimmer */}
      <div className="relative h-[2px] w-full" style={{ background: `linear-gradient(90deg, transparent, ${colors[0]}, ${colors[1]}, transparent)` }} />
      <AnimatePresence>
        {activeBurst && greet && (
          <motion.div
            key={theme}
            initial={reduceMotion ? false : { opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-28 sm:top-[16vh] flex justify-center px-4"
          >
            <div
              className={`${display.className} inline-flex items-center gap-3 rounded-full bg-warm-alabaster/95 backdrop-blur-sm px-5 py-2.5 text-center text-lg md:text-2xl text-brand-dark shadow-md`}
              style={{ border: `1px solid ${colors[1]}` }}
            >
              {badgeIcon && (
                <img
                  src={badgeIcon}
                  alt=""
                  width={28}
                  height={28}
                  className="w-7 h-7 object-contain shrink-0"
                />
              )}
              <span>{text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}