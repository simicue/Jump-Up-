
import React, { useRef, useEffect, useCallback } from 'react';
import { GameState, Platform, PlatformType, Player } from '../types';

interface GameEngineProps {
  gameState: GameState;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
  onCoinCollect: () => void;
  skinColor: string;
  bgColor: string;
  sessionKey: number;
  isReviveMode: boolean;
  sfxVolume: number;
}

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 650;
const GRAVITY_BASE = 0.35;
const JUMP_FORCE = -12.5;
const PLAYER_SPEED = 7.5;
const PLATFORM_COUNT = 10;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const GameEngine: React.FC<GameEngineProps> = ({ 
  gameState, onGameOver, onScoreUpdate, onCoinCollect, skinColor, bgColor, sessionKey, isReviveMode, sfxVolume
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<Player & { animScale: number; targetAnimScale: number }>({ 
    x: 0, y: 0, width: 42, height: 42, vx: 0, vy: 0, animScale: 1, targetAnimScale: 1 
  });
  const platformsRef = useRef<Platform[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const scoreRef = useRef(0);
  const cameraRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});
  const requestRef = useRef<number | undefined>(undefined);
  const touchX = useRef<number | null>(null);

  const playSound = (freq: number, type: OscillatorType = 'sine', duration = 0.1, vol = 0.05) => {
    if (sfxVolume === 0) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime((sfxVolume / 100) * vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  };

  const createParticles = (x: number, y: number, color: string) => {
    for (let i = 0; i < 6; i++) {
      particlesRef.current.push({
        x, y,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
        life: 1,
        color
      });
    }
  };

  const generatePlatform = (y: number, isStarting = false): Platform => {
    const score = scoreRef.current;
    const difficultyLevel = Math.min(score / 200, 20); 
    
    let type = PlatformType.NORMAL;
    if (!isStarting) {
      const rand = Math.random();
      const movingProb = 0.15 + (difficultyLevel * 0.035);
      const breakProb = 0.1 + (difficultyLevel * 0.025);
      if (rand < movingProb) type = PlatformType.MOVING;
      else if (rand < movingProb + breakProb) type = PlatformType.BREAKABLE;
    }

    const baseWidth = isStarting ? 120 : 100;
    const width = Math.max(baseWidth - (difficultyLevel * 4), 42);
    const x = isStarting ? (CANVAS_WIDTH / 2 - width/2) : Math.random() * (CANVAS_WIDTH - width);
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      x, y, width, height: 22, type,
      direction: Math.random() > 0.5 ? 1 : -1,
      isBroken: false,
      hasCoin: !isStarting && Math.random() > 0.88
    };
  };

  const initGame = useCallback((revive: boolean) => {
    if (!revive) {
      scoreRef.current = 0;
      cameraRef.current = 0;
      playerRef.current = {
        x: CANVAS_WIDTH / 2 - 21,
        y: CANVAS_HEIGHT - 160,
        width: 42, height: 42, vx: 0, vy: 0,
        animScale: 1, targetAnimScale: 1
      };
      const startPlatforms: Platform[] = [];
      let currentY = CANVAS_HEIGHT - 80;
      for (let i = 0; i < PLATFORM_COUNT; i++) {
        startPlatforms.push(generatePlatform(currentY, i === 0));
        currentY -= 95;
      }
      platformsRef.current = startPlatforms;
    } else {
      playerRef.current.y = cameraRef.current + 300;
      playerRef.current.vy = JUMP_FORCE;
      playerRef.current.vx = 0;
      platformsRef.current.push({
        id: 'revive-' + Date.now(), x: playerRef.current.x - 40, y: playerRef.current.y + 120,
        width: 130, height: 22, type: PlatformType.NORMAL, direction: 1, isBroken: false, hasCoin: false
      });
    }
  }, []);

  const update = useCallback(() => {
    if (gameState !== GameState.PLAYING) return;
    const p = playerRef.current;
    const platforms = platformsRef.current;
    const score = scoreRef.current;

    // Movimiento Android: Posición del toque
    if (keysRef.current['ArrowLeft'] || keysRef.current['a']) p.vx = -PLAYER_SPEED;
    else if (keysRef.current['ArrowRight'] || keysRef.current['d']) p.vx = PLAYER_SPEED;
    else if (touchX.current !== null) {
      // Si toca la mitad izquierda o derecha
      const isLeftSide = touchX.current < window.innerWidth / 2;
      p.vx = isLeftSide ? -PLAYER_SPEED : PLAYER_SPEED;
    } else {
      p.vx *= 0.8; 
    }

    p.x += p.vx;
    const currentGravity = GRAVITY_BASE + Math.min(score / 9000, 0.12);
    p.vy += currentGravity;
    p.y += p.vy;

    // Wrap horizontal (Android Style)
    if (p.x > CANVAS_WIDTH) p.x = -p.width + 2;
    if (p.x < -p.width) p.x = CANVAS_WIDTH - 2;

    p.animScale += (p.targetAnimScale - p.animScale) * 0.25;
    p.targetAnimScale = Math.abs(p.vy) > 1.5 ? 0.82 : 1;

    if (p.vy > 0) {
      for (const plat of platforms) {
        if (!plat.isBroken && 
            p.x + p.width * 0.7 > plat.x && p.x + p.width * 0.3 < plat.x + plat.width && 
            p.y + p.height > plat.y && p.y + p.height < plat.y + plat.height + p.vy + 8) {
          
          p.y = plat.y - p.height;
          p.vy = JUMP_FORCE;
          p.animScale = 1.45;
          playSound(500 + Math.min(score, 500), 'sine', 0.1, 0.04);
          createParticles(p.x + p.width/2, plat.y, skinColor);
          
          if (plat.type === PlatformType.BREAKABLE) {
            plat.isBroken = true;
            playSound(120, 'square', 0.2, 0.06);
          }
          break; 
        }
      }
    }

    platforms.forEach(plat => {
      if (plat.hasCoin && p.x + p.width > plat.x && p.x < plat.x + plat.width &&
          p.y + p.height > plat.y - 50 && p.y < plat.y) {
        plat.hasCoin = false;
        onCoinCollect();
        playSound(1400, 'sine', 0.15, 0.07);
      }
    });

    if (p.y < cameraRef.current + CANVAS_HEIGHT / 2.3) {
      cameraRef.current = p.y - CANVAS_HEIGHT / 2.3;
      const currentScore = Math.floor(-cameraRef.current / 12);
      if (currentScore > scoreRef.current) {
        scoreRef.current = currentScore;
        onScoreUpdate(scoreRef.current);
      }
    }

    platforms.forEach(plat => {
      if (plat.type === PlatformType.MOVING) {
        const moveSpeed = 2.8 + Math.min(score / 1500, 5);
        plat.x += plat.direction * moveSpeed;
        if (plat.x < 0 || plat.x + plat.width > CANVAS_WIDTH) plat.direction *= -1;
      }
    });

    if (platforms[platforms.length - 1].y > cameraRef.current - 200) {
      const verticalGap = 100 + Math.min(score / 130, 75);
      platforms.push(generatePlatform(platforms[platforms.length - 1].y - (Math.floor(Math.random() * 50) + verticalGap)));
    }
    
    if (platforms.length > 30) platformsRef.current = platforms.slice(-20);
    particlesRef.current = particlesRef.current.filter(part => {
      part.x += part.vx;
      part.y += part.vy;
      part.life -= 0.03;
      return part.life > 0;
    });

    if (p.y > cameraRef.current + CANVAS_HEIGHT + 300) {
      onGameOver(scoreRef.current);
      return;
    }

    render();
    requestRef.current = requestAnimationFrame(update);
  }, [gameState, onGameOver, onScoreUpdate, onCoinCollect, skinColor]);

  const render = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.save();
    ctx.translate(0, -cameraRef.current);

    platformsRef.current.forEach(plat => {
      if (plat.isBroken) return;
      let color = '#4ade80';
      if (plat.type === PlatformType.MOVING) color = '#38bdf8';
      if (plat.type === PlatformType.BREAKABLE) color = '#ef4444';
      
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.width, plat.height, 10);
      ctx.fill();
      
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(plat.x, plat.y + plat.height * 0.7, plat.width, plat.height * 0.3);

      if (plat.hasCoin) {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(plat.x + plat.width/2, plat.y - 25, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    particlesRef.current.forEach(part => {
      ctx.globalAlpha = part.life;
      ctx.fillStyle = part.color;
      ctx.beginPath();
      ctx.arc(part.x, part.y, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    const p = playerRef.current;
    const drawW = p.width * (2 - p.animScale);
    const drawH = p.height * p.animScale;
    const centerX = p.x + p.width/2;
    const centerY = p.y + p.height - drawH/2;

    ctx.fillStyle = skinColor;
    ctx.shadowBlur = 20;
    ctx.shadowColor = skinColor;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, drawW/2, drawH/2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    const eyeOffsetX = (p.vx * 1.2);
    const eyeOffsetY = (p.vy * 0.25);
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(centerX - 9 + eyeOffsetX, centerY - 6 + eyeOffsetY, 6, 0, Math.PI * 2);
    ctx.arc(centerX + 9 + eyeOffsetX, centerY - 6 + eyeOffsetY, 6, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(centerX - 9 + eyeOffsetX * 1.6, centerY - 6 + eyeOffsetY, 3, 0, Math.PI * 2);
    ctx.arc(centerX + 9 + eyeOffsetX * 1.6, centerY - 6 + eyeOffsetY, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      initGame(isReviveMode);
      requestRef.current = requestAnimationFrame(update);
    }
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [gameState, sessionKey, isReviveMode, initGame, update]);

  useEffect(() => {
    const hDown = (e: KeyboardEvent) => keysRef.current[e.key] = true;
    const hUp = (e: KeyboardEvent) => keysRef.current[e.key] = false;
    
    // Mejor entrada para Android: Detección táctil continua
    const hTS = (e: TouchEvent) => { 
        if (e.cancelable) e.preventDefault(); 
        touchX.current = e.touches[0].clientX; 
    };
    const hTM = (e: TouchEvent) => {
        if (e.cancelable) e.preventDefault();
        touchX.current = e.touches[0].clientX;
    };
    const hTE = (e: TouchEvent) => {
        if (e.touches.length === 0) touchX.current = null;
        else touchX.current = e.touches[0].clientX;
    };

    window.addEventListener('keydown', hDown);
    window.addEventListener('keyup', hUp);
    window.addEventListener('touchstart', hTS, { passive: false });
    window.addEventListener('touchmove', hTM, { passive: false });
    window.addEventListener('touchend', hTE);
    
    return () => {
      window.removeEventListener('keydown', hDown);
      window.removeEventListener('keyup', hUp);
      window.removeEventListener('touchstart', hTS);
      window.removeEventListener('touchmove', hTM);
      window.removeEventListener('touchend', hTE);
    };
  }, []);

  return (
    <div className="flex items-center justify-center w-full h-full bg-slate-950 p-2 overflow-hidden">
        <canvas 
            ref={canvasRef} 
            width={CANVAS_WIDTH} 
            height={CANVAS_HEIGHT} 
            className="bg-black max-h-full max-w-full w-auto h-auto aspect-[400/650] touch-none shadow-[0_0_100px_rgba(0,0,0,0.5)] rounded-[2.5rem] border-4 border-slate-900" 
        />
    </div>
  );
};

export default GameEngine;
