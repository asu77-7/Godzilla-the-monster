import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Hand,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Volume2,
  Wind,
  Zap,
  Home,
  Trophy,
  Coins,
  Gem,
  Crosshair,
} from 'lucide-react';
import { BattleResult, GameModeDefinition, SaveData } from '../types';
import {
  BATTLE_BACKDROP_IMAGE,
  TITANS,
  computeTitanStats,
  getSkinConfig,
} from '../data/gameData';
import { soundEngine } from '../utils/audio';

interface GameplayHUDProps {
  save: SaveData;
  mode: GameModeDefinition;
  onExitMenu: () => void;
  onBattleComplete: (result: BattleResult) => void;
}

interface Building {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  destroyed: boolean;
  floors: number;
  firePhase: number;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  damage: number;
  color: string;
  life: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  big?: boolean;
}

interface HudSnapshot {
  playerHp: number;
  playerMaxHp: number;
  atomic: number;
  bossHp: number;
  bossMaxHp: number;
  destructionScore: number;
  buildingsDestroyed: number;
  buildingTarget: number;
  timeElapsed: number;
  playerNormX: number;
  playerNormY: number;
  bossNormX: number;
  bossNormY: number;
  blocking: boolean;
  atomicActive: boolean;
  stunnedBoss: boolean;
  cooldowns: {
    attack: number;
    heavy: number;
    pulse: number;
    roar: number;
    dodge: number;
  };
  bossState: 'prowl' | 'charge' | 'beam' | 'stunned';
}

const ARENA_W = 1280;
const ARENA_H = 720;

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function GameplayHUD({
  save,
  mode,
  onExitMenu,
  onBattleComplete,
}: GameplayHUDProps) {
  const titan = TITANS[save.activeTitanId];
  const titanProg = save.titanProgress[save.activeTitanId];
  const skinCfg = getSkinConfig(save.activeTitanId, titanProg.skin);
  const playerStats = computeTitanStats(save.activeTitanId, titanProg.level);
  const bossTitan = TITANS[mode.bossId];
  const bossMaxHp = Math.round(bossTitan.baseStats.hp * mode.bossHpMultiplier);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyVecRef = useRef({ x: 0, y: 0 });
  const joyDraggingRef = useRef(false);

  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const [result, setResult] = useState<BattleResult | null>(null);
  const endedRef = useRef(false);
  const reportedRef = useRef(false);

  const [hud, setHud] = useState<HudSnapshot>({
    playerHp: playerStats.hp,
    playerMaxHp: playerStats.hp,
    atomic: 68,
    bossHp: bossMaxHp,
    bossMaxHp,
    destructionScore: 0,
    buildingsDestroyed: 0,
    buildingTarget: mode.buildingTarget,
    timeElapsed: 0,
    playerNormX: 0.28,
    playerNormY: 0.62,
    bossNormX: 0.72,
    bossNormY: 0.36,
    blocking: false,
    atomicActive: false,
    stunnedBoss: false,
    cooldowns: { attack: 0, heavy: 0, pulse: 0, roar: 0, dodge: 0 },
    bossState: 'prowl',
  });

  // Mutable simulation ref
  const simRef = useRef<{
    player: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      facingX: number;
      facingY: number;
      hp: number;
      maxHp: number;
      atomic: number;
      blocking: boolean;
      dodgeTimer: number;
      hitFlash: number;
      beamTimer: number;
      walkPhase: number;
      cdAttack: number;
      cdHeavy: number;
      cdPulse: number;
      cdRoar: number;
      cdDodge: number;
    };
    boss: {
      x: number;
      y: number;
      hp: number;
      maxHp: number;
      state: 'prowl' | 'charge' | 'beam' | 'stunned';
      stateTimer: number;
      targetAngle: number;
      hitFlash: number;
      wingPhase: number;
      beamTick: number;
    };
    buildings: Building[];
    projectiles: Projectile[];
    particles: Particle[];
    shockwaves: Shockwave[];
    floatingTexts: FloatingText[];
    keys: Set<string>;
    score: number;
    buildingsDestroyed: number;
    timeElapsed: number;
    damageDealt: number;
    atomicUses: number;
    shake: number;
    hudAccum: number;
  } | null>(null);

  const createInitialSim = useCallback(() => {
    const buildings: Building[] = [];
    const target = mode.buildingTarget;
    let tries = 0;
    while (buildings.length < target && tries < 240) {
      tries++;
      const x = 140 + Math.random() * (ARENA_W - 280);
      const y = 160 + Math.random() * (ARENA_H - 310);
      // Keep starting zones slightly open
      if (Math.hypot(x - 320, y - 420) < 120) continue;
      if (Math.hypot(x - 940, y - 310) < 120) continue;
      if (buildings.some((b) => Math.hypot(b.x - x, b.y - y) < 82)) continue;
      const w = 38 + Math.random() * 28;
      const h = 36 + Math.random() * 26;
      buildings.push({
        x,
        y,
        w,
        h,
        hp: 100,
        maxHp: 100,
        destroyed: false,
        floors: 3 + Math.floor(Math.random() * 4),
        firePhase: Math.random() * Math.PI * 2,
      });
    }

    return {
      player: {
        x: 320,
        y: 420,
        vx: 0,
        vy: 0,
        facingX: 1,
        facingY: -0.1,
        hp: playerStats.hp,
        maxHp: playerStats.hp,
        atomic: 86,
        blocking: false,
        dodgeTimer: 0,
        hitFlash: 0,
        beamTimer: 0,
        walkPhase: 0,
        cdAttack: 0,
        cdHeavy: 0,
        cdPulse: 0,
        cdRoar: 0,
        cdDodge: 0,
      },
      boss: {
        x: 940,
        y: 310,
        hp: bossMaxHp,
        maxHp: bossMaxHp,
        state: 'prowl' as const,
        stateTimer: 2.2,
        targetAngle: Math.PI,
        hitFlash: 0,
        wingPhase: 0,
        beamTick: 0,
      },
      buildings,
      projectiles: [],
      particles: [],
      shockwaves: [],
      floatingTexts: [],
      keys: new Set<string>(),
      score: 0,
      buildingsDestroyed: 0,
      timeElapsed: 0,
      damageDealt: 0,
      atomicUses: 0,
      shake: 0,
      hudAccum: 0,
    };
  }, [bossMaxHp, mode.buildingTarget, playerStats.hp]);

  useEffect(() => {
    simRef.current = createInitialSim();
    endedRef.current = false;
    reportedRef.current = false;
    pausedRef.current = false;
    setPaused(false);
    setResult(null);
  }, [createInitialSim]);

  const spawnBurst = useCallback(
    (x: number, y: number, color: string, count: number, speed = 180) => {
      const sim = simRef.current;
      if (!sim) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = (0.25 + Math.random() * 0.9) * speed;
        const life = 0.35 + Math.random() * 0.5;
        sim.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          r: 3 + Math.random() * 5,
          color,
          life,
          maxLife: life,
        });
      }
    },
    [],
  );

  const addFloat = useCallback(
    (x: number, y: number, text: string, color: string, big = false) => {
      const sim = simRef.current;
      if (!sim) return;
      sim.floatingTexts.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y - 20,
        text,
        color,
        life: big ? 1.15 : 0.78,
        maxLife: big ? 1.15 : 0.78,
        big,
      });
    },
    [],
  );

  const damageBuilding = useCallback(
    (b: Building, dmg: number) => {
      const sim = simRef.current;
      if (!sim || b.destroyed) return;
      b.hp -= dmg;
      if (b.hp <= 0) {
        b.destroyed = true;
        b.hp = 0;
        sim.buildingsDestroyed += 1;
        const pts = 52000 + Math.floor(Math.random() * 14000);
        sim.score += pts;
        sim.player.atomic = Math.min(100, sim.player.atomic + 6);
        sim.shake = Math.max(sim.shake, 7);
        spawnBurst(b.x, b.y, '#FF8E2C', 14, 150);
        spawnBurst(b.x, b.y, '#64748B', 10, 120);
        addFloat(b.x, b.y, `+${(pts / 1000).toFixed(0)}K`, '#FF8E2C');
        soundEngine.playCollapse();
      }
    },
    [addFloat, spawnBurst],
  );

  const damageBoss = useCallback(
    (dmg: number, labelColor = '#00C8FF', big = false) => {
      const sim = simRef.current;
      if (!sim || endedRef.current) return;
      const finalDmg = Math.max(80, Math.round(dmg));
      sim.boss.hp = Math.max(0, sim.boss.hp - finalDmg);
      sim.boss.hitFlash = 0.14;
      sim.damageDealt += finalDmg;
      sim.score += finalDmg * 38;
      sim.shake = Math.max(sim.shake, big ? 14 : 6);
      addFloat(sim.boss.x, sim.boss.y - 36, `${finalDmg.toLocaleString()}`, labelColor, big);
      spawnBurst(sim.boss.x, sim.boss.y, labelColor, big ? 18 : 8, big ? 260 : 150);
    },
    [addFloat, spawnBurst],
  );

  const finishBattle = useCallback(
    (victory: boolean) => {
      if (endedRef.current) return;
      endedRef.current = true;
      const sim = simRef.current;
      if (!sim) return;
      const coinsEarned = victory
        ? mode.rewardCoins + sim.buildingsDestroyed * 180
        : Math.round(mode.rewardCoins * 0.28 + sim.buildingsDestroyed * 90);
      const crystalsEarned = victory
        ? mode.rewardCrystals
        : Math.round(mode.rewardCrystals * 0.22);
      const unlockedGhidorah =
        victory &&
        mode.bossId === 'ghidorah' &&
        !save.titanProgress.ghidorah.unlocked;

      const finalResult: BattleResult = {
        victory,
        modeId: mode.id,
        modeName: mode.name,
        destructionScore: sim.score,
        buildingsDestroyed: sim.buildingsDestroyed,
        buildingTarget: mode.buildingTarget,
        timeElapsed: sim.timeElapsed,
        damageDealt: sim.damageDealt,
        coinsEarned,
        crystalsEarned,
        unlockedGhidorah,
        atomicUses: sim.atomicUses,
      };
      setResult(finalResult);
      if (victory) {
        soundEngine.playVictory();
      } else {
        soundEngine.playDefeat();
      }
      if (!reportedRef.current) {
        reportedRef.current = true;
        onBattleComplete(finalResult);
      }
    },
    [mode, onBattleComplete, save.titanProgress.ghidorah.unlocked],
  );

  // Action handlers
  const triggerAttack = useCallback(() => {
    const sim = simRef.current;
    if (!sim || pausedRef.current || endedRef.current || sim.player.cdAttack > 0) return;
    sim.player.cdAttack = 0.42;
    const p = sim.player;
    const angle = Math.atan2(p.facingY, p.facingX);
    const hitX = p.x + Math.cos(angle) * 115;
    const hitY = p.y + Math.sin(angle) * 115;

    // Lunge slightly
    p.x = Math.max(70, Math.min(ARENA_W - 70, p.x + Math.cos(angle) * 28));
    p.y = Math.max(120, Math.min(ARENA_H - 110, p.y + Math.sin(angle) * 28));

    sim.shockwaves.push({
      x: hitX,
      y: hitY,
      r: 22,
      maxR: 135,
      color: '#FF8E2C',
      life: 0.24,
      maxLife: 0.24,
    });
    soundEngine.playHit(false);
    p.atomic = Math.min(100, p.atomic + 10);

    sim.buildings.forEach((b) => {
      if (!b.destroyed && Math.hypot(b.x - hitX, b.y - hitY) < 125) {
        damageBuilding(b, 65);
      }
    });

    if (Math.hypot(sim.boss.x - hitX, sim.boss.y - hitY) < 190) {
      damageBoss(playerStats.atk * 0.72, '#FF8E2C', false);
    }
  }, [damageBoss, damageBuilding, playerStats.atk]);

  const triggerHeavy = useCallback(() => {
    const sim = simRef.current;
    if (!sim || pausedRef.current || endedRef.current || sim.player.cdHeavy > 0) return;
    sim.player.cdHeavy = 1.65;
    const p = sim.player;
    sim.shockwaves.push({
      x: p.x,
      y: p.y,
      r: 25,
      maxR: 220,
      color: '#E32F20',
      life: 0.36,
      maxLife: 0.36,
    });
    sim.shake = Math.max(sim.shake, 11);
    soundEngine.playHit(true);
    p.atomic = Math.min(100, p.atomic + 14);

    sim.buildings.forEach((b) => {
      if (!b.destroyed && Math.hypot(b.x - p.x, b.y - p.y) < 220) {
        damageBuilding(b, 120);
      }
    });
    if (Math.hypot(sim.boss.x - p.x, sim.boss.y - p.y) < 260) {
      damageBoss(playerStats.atk * 1.32, '#FFB4A8', true);
    }
  }, [damageBoss, damageBuilding, playerStats.atk]);

  const triggerPulse = useCallback(() => {
    const sim = simRef.current;
    if (!sim || pausedRef.current || endedRef.current || sim.player.cdPulse > 0) return;
    sim.player.cdPulse = 3.2;
    const p = sim.player;
    sim.shockwaves.push({
      x: p.x,
      y: p.y,
      r: 30,
      maxR: 320,
      color: skinCfg.accentColor,
      life: 0.48,
      maxLife: 0.48,
    });
    sim.projectiles = sim.projectiles.filter(
      (proj) => Math.hypot(proj.x - p.x, proj.y - p.y) > 330,
    );
    soundEngine.playPulse();
    p.atomic = Math.min(100, p.atomic + 8);
    sim.shake = Math.max(sim.shake, 12);

    sim.buildings.forEach((b) => {
      if (!b.destroyed && Math.hypot(b.x - p.x, b.y - p.y) < 310) {
        damageBuilding(b, 110);
      }
    });
    const dist = Math.hypot(sim.boss.x - p.x, sim.boss.y - p.y);
    if (dist < 360) {
      damageBoss(playerStats.atk * 1.15, skinCfg.accentColor, true);
      // Knockback boss
      const ang = Math.atan2(sim.boss.y - p.y, sim.boss.x - p.x);
      sim.boss.x = Math.max(90, Math.min(ARENA_W - 90, sim.boss.x + Math.cos(ang) * 110));
      sim.boss.y = Math.max(130, Math.min(ARENA_H - 130, sim.boss.y + Math.sin(ang) * 80));
    }
  }, [damageBoss, damageBuilding, playerStats.atk, skinCfg.accentColor]);

  const triggerRoar = useCallback(() => {
    const sim = simRef.current;
    if (!sim || pausedRef.current || endedRef.current || sim.player.cdRoar > 0) return;
    sim.player.cdRoar = 5.5;
    sim.player.atomic = Math.min(100, sim.player.atomic + 24);
    sim.boss.state = 'stunned';
    sim.boss.stateTimer = 2.4;
    sim.shockwaves.push({
      x: sim.player.x,
      y: sim.player.y,
      r: 20,
      maxR: 480,
      color: '#FF8E2C',
      life: 0.52,
      maxLife: 0.52,
    });
    addFloat(sim.player.x, sim.player.y - 45, 'ROAR! +ENERGY', '#FF8E2C', true);
    addFloat(sim.boss.x, sim.boss.y - 65, 'STUNNED', '#FFD166', false);
    soundEngine.playRoar();
    sim.shake = Math.max(sim.shake, 9);
  }, [addFloat]);

  const triggerAtomicBreath = useCallback(() => {
    const sim = simRef.current;
    if (!sim || pausedRef.current || endedRef.current) return;
    if (sim.player.atomic < 75 || sim.player.beamTimer > 0) return;
    sim.player.atomic = Math.max(0, sim.player.atomic - 75);
    sim.player.beamTimer = 1.25;
    sim.atomicUses += 1;
    // Aim beam directly toward boss
    const dx = sim.boss.x - sim.player.x;
    const dy = sim.boss.y - sim.player.y;
    const len = Math.hypot(dx, dy) || 1;
    sim.player.facingX = dx / len;
    sim.player.facingY = dy / len;
    sim.shake = Math.max(sim.shake, 16);
    soundEngine.playAtomicBreath();
    addFloat(sim.player.x, sim.player.y - 52, titan.ultimateName.toUpperCase(), skinCfg.beamColor, true);
  }, [addFloat, skinCfg.beamColor, titan.ultimateName]);

  const triggerDodge = useCallback(() => {
    const sim = simRef.current;
    if (!sim || pausedRef.current || endedRef.current || sim.player.cdDodge > 0) return;
    sim.player.cdDodge = 1.1;
    sim.player.dodgeTimer = 0.28;
    const p = sim.player;
    let dx = joyVecRef.current.x;
    let dy = joyVecRef.current.y;
    if (sim.keys.has('KeyA') || sim.keys.has('ArrowLeft')) dx -= 1;
    if (sim.keys.has('KeyD') || sim.keys.has('ArrowRight')) dx += 1;
    if (sim.keys.has('KeyW') || sim.keys.has('ArrowUp')) dy -= 1;
    if (sim.keys.has('KeyS') || sim.keys.has('ArrowDown')) dy += 1;
    if (dx === 0 && dy === 0) {
      dx = p.facingX;
      dy = p.facingY;
    }
    const len = Math.hypot(dx, dy) || 1;
    p.x = Math.max(60, Math.min(ARENA_W - 60, p.x + (dx / len) * 165));
    p.y = Math.max(120, Math.min(ARENA_H - 110, p.y + (dy / len) * 165));
    spawnBurst(p.x, p.y, '#00C8FF', 10, 120);
    soundEngine.playDodge();
  }, [spawnBurst]);

  const setBlocking = useCallback((active: boolean) => {
    const sim = simRef.current;
    if (!sim) return;
    sim.player.blocking = active;
  }, []);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const sim = simRef.current;
      if (!sim) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (!endedRef.current) {
          pausedRef.current = !pausedRef.current;
          setPaused(pausedRef.current);
          soundEngine.playClick();
        }
        return;
      }
      sim.keys.add(e.code);
      if (e.repeat) return;
      if (e.code === 'KeyJ' || e.code === 'Digit1') triggerAttack();
      if (e.code === 'KeyK' || e.code === 'Digit2') triggerHeavy();
      if (e.code === 'KeyL' || e.code === 'Digit3') triggerPulse();
      if (e.code === 'KeyR' || e.code === 'Digit4') triggerRoar();
      if (e.code === 'Space' || e.code === 'KeyE') triggerAtomicBreath();
      if (e.code === 'KeyQ') triggerDodge();
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') setBlocking(true);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const sim = simRef.current;
      if (!sim) return;
      sim.keys.delete(e.code);
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') setBlocking(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [setBlocking, triggerAtomicBreath, triggerAttack, triggerDodge, triggerHeavy, triggerPulse, triggerRoar]);

  // Main game loop & canvas renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const sim = simRef.current;

      if (sim && !pausedRef.current && !endedRef.current) {
        const p = sim.player;
        const boss = sim.boss;
        sim.timeElapsed += dt;

        // Time limit defeat check
        if (mode.timeLimitSeconds && sim.timeElapsed >= mode.timeLimitSeconds) {
          finishBattle(false);
        }

        // Cooldowns & timers
        p.cdAttack = Math.max(0, p.cdAttack - dt);
        p.cdHeavy = Math.max(0, p.cdHeavy - dt);
        p.cdPulse = Math.max(0, p.cdPulse - dt);
        p.cdRoar = Math.max(0, p.cdRoar - dt);
        p.cdDodge = Math.max(0, p.cdDodge - dt);
        p.dodgeTimer = Math.max(0, p.dodgeTimer - dt);
        p.hitFlash = Math.max(0, p.hitFlash - dt);
        boss.hitFlash = Math.max(0, boss.hitFlash - dt);
        p.atomic = Math.min(100, p.atomic + dt * 3.8);
        sim.shake = Math.max(0, sim.shake - dt * 26);

        // Player Movement
        let mx = joyVecRef.current.x;
        let my = joyVecRef.current.y;
        if (sim.keys.has('KeyA') || sim.keys.has('ArrowLeft')) mx -= 1;
        if (sim.keys.has('KeyD') || sim.keys.has('ArrowRight')) mx += 1;
        if (sim.keys.has('KeyW') || sim.keys.has('ArrowUp')) my -= 1;
        if (sim.keys.has('KeyS') || sim.keys.has('ArrowDown')) my += 1;

        const mLen = Math.hypot(mx, my);
        if (mLen > 0.05) {
          const speed = (175 + playerStats.spd * 1.9) * (p.blocking ? 0.45 : 1);
          const nx = mx / Math.max(1, mLen);
          const ny = my / Math.max(1, mLen);
          p.x = Math.max(60, Math.min(ARENA_W - 60, p.x + nx * speed * dt));
          p.y = Math.max(125, Math.min(ARENA_H - 125, p.y + ny * speed * dt));
          p.facingX = nx;
          p.facingY = ny;
          p.walkPhase += dt * 9;

          // Trample weak buildings when walking through
          sim.buildings.forEach((b) => {
            if (!b.destroyed && Math.hypot(b.x - p.x, b.y - p.y) < 52) {
              damageBuilding(b, dt * 80);
            }
          });
        }

        // Atomic Breath Active Beam
        if (p.beamTimer > 0) {
          p.beamTimer = Math.max(0, p.beamTimer - dt);
          const dx = boss.x - p.x;
          const dy = boss.y - p.y;
          const dist = Math.hypot(dx, dy) || 1;
          // Gently track boss
          const tx = dx / dist;
          const ty = dy / dist;
          p.facingX += (tx - p.facingX) * dt * 5.5;
          p.facingY += (ty - p.facingY) * dt * 5.5;
          const fl = Math.hypot(p.facingX, p.facingY) || 1;
          p.facingX /= fl;
          p.facingY /= fl;

          // Ray-circle intersection vs boss and buildings
          const beamLen = 960;
          const ex = p.x + p.facingX * beamLen;
          const ey = p.y + p.facingY * beamLen;
          const pointToSeg = (px: number, py: number) => {
            const l2 = (ex - p.x) ** 2 + (ey - p.y) ** 2;
            const t = Math.max(0, Math.min(1, ((px - p.x) * (ex - p.x) + (py - p.y) * (ey - p.y)) / l2));
            return Math.hypot(px - (p.x + t * (ex - p.x)), py - (p.y + t * (ey - p.y)));
          };

          if (pointToSeg(boss.x, boss.y) < 68) {
            boss.hp = Math.max(0, boss.hp - playerStats.atk * 2.75 * dt);
            boss.hitFlash = 0.08;
            sim.damageDealt += Math.round(playerStats.atk * 2.75 * dt);
            sim.score += Math.round(92000 * dt);
            sim.shake = Math.max(sim.shake, 10);
            if (Math.random() < 0.55) {
              spawnBurst(boss.x, boss.y, skinCfg.beamColor, 2, 220);
            }
          }
          sim.buildings.forEach((b) => {
            if (!b.destroyed && pointToSeg(b.x, b.y) < 42) {
              damageBuilding(b, dt * 320);
            }
          });
        }

        // Boss AI
        boss.wingPhase += dt * (boss.state === 'stunned' ? 1.5 : 4.2);
        boss.stateTimer -= dt;
        const dxB = p.x - boss.x;
        const dyB = p.y - boss.y;
        const distB = Math.hypot(dxB, dyB) || 1;

        if (boss.state === 'stunned') {
          if (boss.stateTimer <= 0) {
            boss.state = 'prowl';
            boss.stateTimer = 2.0;
          }
        } else if (boss.state === 'prowl') {
          const desiredDist = 360;
          const moveSpeed = 128 + (1 - boss.hp / boss.maxHp) * 52;
          const radial = distB > desiredDist ? 0.55 : distB < 230 ? -0.55 : 0;
          const tx = (dxB / distB) * radial - (dyB / distB) * 0.72;
          const ty = (dyB / distB) * radial + (dxB / distB) * 0.72;
          boss.x = Math.max(100, Math.min(ARENA_W - 100, boss.x + tx * moveSpeed * dt));
          boss.y = Math.max(140, Math.min(ARENA_H - 150, boss.y + ty * moveSpeed * dt));
          boss.targetAngle = Math.atan2(dyB, dxB);
          if (boss.stateTimer <= 0) {
            boss.state = 'charge';
            boss.stateTimer = 0.85;
          }
        } else if (boss.state === 'charge') {
          boss.targetAngle = Math.atan2(dyB, dxB);
          if (boss.stateTimer <= 0) {
            boss.state = 'beam';
            boss.stateTimer = 0.9;
            boss.beamTick = 0;
            // Fire 3 Gravity Beam projectiles in a tight spread
            const count = mode.bossId === 'ghidorah' ? 3 : 2;
            const spread = mode.bossId === 'ghidorah' ? 0.16 : 0.12;
            for (let i = 0; i < count; i++) {
              const offset = (i - (count - 1) / 2) * spread;
              const ang = boss.targetAngle + offset;
              sim.projectiles.push({
                x: boss.x + Math.cos(ang) * 48,
                y: boss.y + Math.sin(ang) * 48,
                vx: Math.cos(ang) * 460,
                vy: Math.sin(ang) * 460,
                r: 14,
                damage: Math.round((560 + (boss.maxHp / 28)) * mode.bossDamageMultiplier),
                color: bossTitan.beamColor,
                life: 2.5,
              });
            }
            spawnBurst(boss.x, boss.y, bossTitan.beamColor, 10, 140);
            soundEngine.playHit(true);
          }
        } else if (boss.state === 'beam') {
          if (boss.stateTimer <= 0) {
            boss.state = 'prowl';
            boss.stateTimer = 2.0 + Math.random() * 1.1;
          }
        }

        // Projectiles update
        for (let i = sim.projectiles.length - 1; i >= 0; i--) {
          const proj = sim.projectiles[i];
          proj.x += proj.vx * dt;
          proj.y += proj.vy * dt;
          proj.life -= dt;

          // Collide with buildings
          sim.buildings.forEach((b) => {
            if (!b.destroyed && Math.hypot(b.x - proj.x, b.y - proj.y) < 34) {
              damageBuilding(b, 55);
            }
          });

          // Collide with player
          if (Math.hypot(p.x - proj.x, p.y - proj.y) < 42 + proj.r) {
            if (p.dodgeTimer <= 0) {
              const mitigation = 1 - Math.min(0.45, playerStats.def / 2600);
              const blockMult = p.blocking ? 0.25 : 1;
              const taken = Math.max(85, Math.round(proj.damage * mitigation * blockMult));
              p.hp = Math.max(0, p.hp - taken);
              p.hitFlash = 0.2;
              sim.shake = Math.max(sim.shake, p.blocking ? 4 : 9);
              addFloat(
                p.x,
                p.y - 42,
                p.blocking ? `BLOCK -${taken}` : `-${taken}`,
                p.blocking ? '#99DEFF' : '#FFB4A8',
              );
              spawnBurst(proj.x, proj.y, proj.color, 9, 140);
            } else {
              addFloat(p.x, p.y - 42, 'EVADED', '#2EE59D');
            }
            sim.projectiles.splice(i, 1);
            continue;
          }

          if (
            proj.life <= 0 ||
            proj.x < -40 ||
            proj.x > ARENA_W + 40 ||
            proj.y < -40 ||
            proj.y > ARENA_H + 40
          ) {
            sim.projectiles.splice(i, 1);
          }
        }

        // Particles, shockwaves, floating texts
        for (let i = sim.particles.length - 1; i >= 0; i--) {
          const pt = sim.particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vx *= 0.94;
          pt.vy *= 0.94;
          pt.life -= dt;
          if (pt.life <= 0) sim.particles.splice(i, 1);
        }
        for (let i = sim.shockwaves.length - 1; i >= 0; i--) {
          const sw = sim.shockwaves[i];
          sw.life -= dt;
          const t = 1 - sw.life / sw.maxLife;
          sw.r = sw.maxR * t;
          if (sw.life <= 0) sim.shockwaves.splice(i, 1);
        }
        for (let i = sim.floatingTexts.length - 1; i >= 0; i--) {
          const ft = sim.floatingTexts[i];
          ft.y -= 36 * dt;
          ft.life -= dt;
          if (ft.life <= 0) sim.floatingTexts.splice(i, 1);
        }

        // Victory / Defeat checks
        if (boss.hp <= 0) {
          finishBattle(true);
        } else if (p.hp <= 0) {
          finishBattle(false);
        }

        // Throttled HUD snapshot push (~15Hz for silky React state)
        sim.hudAccum += dt;
        if (sim.hudAccum >= 0.065) {
          sim.hudAccum = 0;
          setHud({
            playerHp: Math.round(p.hp),
            playerMaxHp: p.maxHp,
            atomic: Math.round(p.atomic),
            bossHp: Math.round(boss.hp),
            bossMaxHp: boss.maxHp,
            destructionScore: sim.score,
            buildingsDestroyed: sim.buildingsDestroyed,
            buildingTarget: mode.buildingTarget,
            timeElapsed: sim.timeElapsed,
            playerNormX: Math.max(0.05, Math.min(0.95, p.x / ARENA_W)),
            playerNormY: Math.max(0.05, Math.min(0.95, p.y / ARENA_H)),
            bossNormX: Math.max(0.05, Math.min(0.95, boss.x / ARENA_W)),
            bossNormY: Math.max(0.05, Math.min(0.95, boss.y / ARENA_H)),
            blocking: p.blocking,
            atomicActive: p.beamTimer > 0,
            stunnedBoss: boss.state === 'stunned',
            cooldowns: {
              attack: p.cdAttack,
              heavy: p.cdHeavy,
              pulse: p.cdPulse,
              roar: p.cdRoar,
              dodge: p.cdDodge,
            },
            bossState: boss.state,
          });
        }
      }

      // Draw Arena Frame
      ctx.clearRect(0, 0, ARENA_W, ARENA_H);
      if (sim) {
        ctx.save();
        if (save.settings.screenShake && sim.shake > 0.2) {
          const sx = (Math.random() - 0.5) * sim.shake * 1.4;
          const sy = (Math.random() - 0.5) * sim.shake * 1.4;
          ctx.translate(sx, sy);
        }

        // Subtle tactical harbor overlay grid for spatial depth
        ctx.strokeStyle = 'rgba(0, 200, 255, 0.08)';
        ctx.lineWidth = 1;
        for (let gx = 80; gx < ARENA_W; gx += 80) {
          ctx.beginPath();
          ctx.moveTo(gx, 110);
          ctx.lineTo(gx, ARENA_H - 95);
          ctx.stroke();
        }
        for (let gy = 140; gy < ARENA_H - 95; gy += 80) {
          ctx.beginPath();
          ctx.moveTo(40, gy);
          ctx.lineTo(ARENA_W - 40, gy);
          ctx.stroke();
        }

        // Destructible Buildings
        sim.buildings.forEach((b) => {
          if (b.destroyed) {
            ctx.fillStyle = 'rgba(20, 23, 30, 0.72)';
            ctx.fillRect(b.x - b.w * 0.45, b.y - b.h * 0.35, b.w * 0.9, b.h * 0.7);
            const flicker = 0.4 + 0.3 * Math.sin(now * 0.008 + b.firePhase);
            ctx.fillStyle = `rgba(255, 142, 44, ${flicker})`;
            ctx.beginPath();
            ctx.arc(b.x, b.y, 8 + flicker * 8, 0, Math.PI * 2);
            ctx.fill();
            return;
          }
          // Shadow
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.fillRect(b.x - b.w / 2 + 6, b.y - b.h / 2 + 8, b.w, b.h);
          // Body
          ctx.fillStyle = b.hp < 60 ? '#2E2326' : '#1E2530';
          ctx.strokeStyle = b.hp < 60 ? '#FF8E2C' : '#3C484F';
          ctx.lineWidth = 1.5;
          ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
          ctx.strokeRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
          // Lit windows
          ctx.fillStyle = b.hp < 60 ? 'rgba(255,142,44,0.8)' : 'rgba(153,222,255,0.45)';
          const cols = Math.max(2, Math.floor(b.w / 14));
          for (let r = 0; r < 2; r++) {
            for (let c = 0; c < cols; c++) {
              ctx.fillRect(
                b.x - b.w / 2 + 6 + c * 11,
                b.y - b.h / 2 + 6 + r * 12,
                5,
                5,
              );
            }
          }
        });

        // Shockwaves
        sim.shockwaves.forEach((sw) => {
          const alpha = Math.max(0, sw.life / sw.maxLife);
          ctx.strokeStyle = sw.color;
          ctx.globalAlpha = alpha * 0.85;
          ctx.lineWidth = 4 + alpha * 6;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        });

        // Boss charge telegraph line
        const boss = sim.boss;
        if (boss.state === 'charge') {
          ctx.save();
          ctx.strokeStyle = bossTitan.beamColor;
          ctx.globalAlpha = 0.7;
          ctx.lineWidth = 3;
          ctx.setLineDash([12, 10]);
          ctx.beginPath();
          ctx.moveTo(boss.x, boss.y);
          ctx.lineTo(
            boss.x + Math.cos(boss.targetAngle) * 760,
            boss.y + Math.sin(boss.targetAngle) * 760,
          );
          ctx.stroke();
          ctx.restore();
        }

        // Player Atomic Breath Beam
        const p = sim.player;
        if (p.beamTimer > 0) {
          const beamLen = 960;
          const ex = p.x + p.facingX * beamLen;
          const ey = p.y + p.facingY * beamLen;
          ctx.save();
          ctx.lineCap = 'round';
          // Outer glow
          ctx.strokeStyle = skinCfg.beamColor;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 54 + Math.sin(now * 0.06) * 8;
          ctx.beginPath();
          ctx.moveTo(p.x + p.facingX * 28, p.y + p.facingY * 28);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          // Mid glow
          ctx.globalAlpha = 0.78;
          ctx.lineWidth = 26 + Math.sin(now * 0.08) * 4;
          ctx.beginPath();
          ctx.moveTo(p.x + p.facingX * 28, p.y + p.facingY * 28);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          // Core white beam
          ctx.strokeStyle = '#FFFFFF';
          ctx.globalAlpha = 0.96;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(p.x + p.facingX * 28, p.y + p.facingY * 28);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.restore();
        }

        // Draw Player Titan
        ctx.save();
        ctx.translate(p.x, p.y + Math.sin(p.walkPhase) * 3);
        // Ground aura
        const pAura = ctx.createRadialGradient(0, 0, 8, 0, 0, 62);
        pAura.addColorStop(0, `${skinCfg.accentColor}66`);
        pAura.addColorStop(1, 'transparent');
        ctx.fillStyle = pAura;
        ctx.beginPath();
        ctx.arc(0, 0, 62, 0, Math.PI * 2);
        ctx.fill();
        // Body silhouette
        const facingAng = Math.atan2(p.facingY, p.facingX);
        ctx.rotate(facingAng);
        ctx.fillStyle = p.hitFlash > 0 ? '#FFFFFF' : '#16202A';
        ctx.strokeStyle = skinCfg.accentColor;
        ctx.lineWidth = 3;
        // Tail
        ctx.beginPath();
        ctx.moveTo(-22, -8);
        ctx.lineTo(-54, 0);
        ctx.lineTo(-22, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Torso
        ctx.beginPath();
        ctx.ellipse(0, 0, 30, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Dorsal spines glowing
        ctx.fillStyle = skinCfg.accentColor;
        ctx.fillRect(-16, -6, 9, 12);
        ctx.fillRect(-4, -8, 9, 16);
        // Head
        ctx.fillStyle = p.hitFlash > 0 ? '#FFFFFF' : '#1F2C38';
        ctx.beginPath();
        ctx.ellipse(26, 0, 14, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Block Shield Dome
        if (p.blocking) {
          ctx.save();
          ctx.strokeStyle = '#99DEFF';
          ctx.fillStyle = 'rgba(0, 200, 255, 0.16)';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 58, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Player label
        ctx.font = '700 12px "Exo 2", sans-serif';
        ctx.fillStyle = '#99DEFF';
        ctx.textAlign = 'center';
        ctx.fillText(titan.name.toUpperCase(), p.x, p.y + 52);

        // Draw Boss Titan
        ctx.save();
        ctx.translate(boss.x, boss.y);
        const bAura = ctx.createRadialGradient(0, 0, 10, 0, 0, 82);
        bAura.addColorStop(0, `${bossTitan.beamColor}55`);
        bAura.addColorStop(1, 'transparent');
        ctx.fillStyle = bAura;
        ctx.beginPath();
        ctx.arc(0, 0, 82, 0, Math.PI * 2);
        ctx.fill();

        const wingSpread = 62 + Math.sin(boss.wingPhase) * 14;
        // Wings (for Ghidorah / Rodan / Mothra)
        if (bossTitan.category === 'aerial') {
          ctx.fillStyle = boss.hitFlash > 0 ? '#FFFFFF' : '#2C2214';
          ctx.strokeStyle = bossTitan.beamColor;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(-wingSpread, -46);
          ctx.lineTo(-wingSpread + 18, 22);
          ctx.lineTo(0, 12);
          ctx.lineTo(wingSpread - 18, 22);
          ctx.lineTo(wingSpread, -46);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Core body
        ctx.fillStyle = boss.hitFlash > 0 ? '#FFFFFF' : '#301E18';
        ctx.strokeStyle = boss.state === 'stunned' ? '#2EE59D' : '#E32F20';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 38, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Three heads for Ghidorah or single head
        const headOffsets = mode.bossId === 'ghidorah' ? [-22, 0, 22] : [0];
        headOffsets.forEach((ox) => {
          ctx.fillStyle = boss.hitFlash > 0 ? '#FFFFFF' : '#432B12';
          ctx.beginPath();
          ctx.arc(-32, ox, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = bossTitan.beamColor;
          ctx.beginPath();
          ctx.arc(-36, ox, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();

        // Boss label
        ctx.font = '700 12px "Exo 2", sans-serif';
        ctx.fillStyle = '#FFB4A8';
        ctx.textAlign = 'center';
        ctx.fillText(
          boss.state === 'stunned' ? `${mode.bossName.toUpperCase()} · STUNNED` : mode.bossName.toUpperCase(),
          boss.x,
          boss.y + 58,
        );

        // Enemy Projectiles
        sim.projectiles.forEach((proj) => {
          ctx.save();
          ctx.fillStyle = proj.color;
          ctx.shadowColor = proj.color;
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, proj.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, proj.r * 0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Particles
        sim.particles.forEach((pt) => {
          const alpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r * alpha, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;

        // Floating damage/score numbers
        sim.floatingTexts.forEach((ft) => {
          const alpha = Math.max(0, ft.life / ft.maxLife);
          ctx.globalAlpha = alpha;
          ctx.font = ft.big ? '800 22px "Exo 2", sans-serif' : '700 16px "Source Code Pro", monospace';
          ctx.fillStyle = '#0B0E14';
          ctx.textAlign = 'center';
          ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, ft.x, ft.y);
        });
        ctx.globalAlpha = 1;

        ctx.restore();
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [
    addFloat,
    bossTitan.beamColor,
    bossTitan.category,
    damageBuilding,
    finishBattle,
    mode.bossDamageMultiplier,
    mode.bossId,
    mode.bossName,
    mode.buildingTarget,
    mode.timeLimitSeconds,
    playerStats.def,
    playerStats.spd,
    save.settings.screenShake,
    skinCfg.accentColor,
    skinCfg.beamColor,
    spawnBurst,
    titan.name,
  ]);

  // Virtual Joystick pointer logic
  const updateJoystick = (clientX: number, clientY: number) => {
    const base = joyBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const ox = Math.cos(ang) * clamped;
    const oy = Math.sin(ang) * clamped;
    setJoyKnob({ x: ox, y: oy });
    joyVecRef.current = { x: ox / maxR, y: oy / maxR };
  };

  const resetJoystick = () => {
    joyDraggingRef.current = false;
    setJoyKnob({ x: 0, y: 0 });
    joyVecRef.current = { x: 0, y: 0 };
  };

  const handleRestart = () => {
    soundEngine.playClick();
    simRef.current = createInitialSim();
    endedRef.current = false;
    reportedRef.current = false;
    pausedRef.current = false;
    setPaused(false);
    setResult(null);
  };

  const hpPct = Math.max(0, Math.min(100, (hud.playerHp / hud.playerMaxHp) * 100));
  const bossPct = Math.max(0, Math.min(100, (hud.bossHp / hud.bossMaxHp) * 100));
  const atomicReady = hud.atomic >= 75;
  const remainingTime = mode.timeLimitSeconds
    ? Math.max(0, mode.timeLimitSeconds - hud.timeElapsed)
    : hud.timeElapsed;

  return (
    <div className="relative h-screen w-full overflow-hidden flex flex-col justify-between bg-dark-surface-container-lowest select-none">
      {/* Live 3D Combat Viewport Background */}
      <img
        src={BATTLE_BACKDROP_IMAGE}
        alt="Tokyo Bay burning harbor battleground"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
      />

      {/* Edge Vignette Scrims for HUD Readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-dark-surface-container-lowest/85 via-dark-surface-container-lowest/25 to-dark-surface-container-lowest/90"
      />

      {/* Interactive Real-Time 2D Battle Canvas */}
      <canvas
        ref={canvasRef}
        width={ARENA_W}
        height={ARENA_H}
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* TOP HUD ROW */}
      <header className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-start gap-3 p-4 sm:p-5 pointer-events-none">
        {/* Top-Left: Player Titan Health & Atomic Energy */}
        <section
          aria-label="Player Titan status"
          className="md:col-span-4 flex flex-col gap-2 p-3.5 rounded-md bg-dark-surface-container-lowest/88 backdrop-blur-sm border border-dark-outline-variant pointer-events-auto"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded bg-dark-primary-container text-dark-on-primary-container inline-flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
              </span>
              <div>
                <div className="font-headline text-sm sm:text-base font-bold text-dark-on-surface uppercase leading-tight">
                  {titan.name}
                </div>
                <div className="font-label text-[11px] font-semibold text-dark-primary">
                  LVL {titanProg.level} • ALPHA
                </div>
              </div>
            </div>
            <span className="font-mono text-xs sm:text-sm font-semibold text-success tabular-nums">
              {hud.playerHp.toLocaleString()} / {hud.playerMaxHp.toLocaleString()}
            </span>
          </div>

          {/* Health Bar */}
          <div className="w-full h-3 rounded-sm bg-dark-surface-container-high overflow-hidden border border-dark-outline-variant">
            <div
              className="h-full bg-success transition-all duration-150"
              style={{ width: `${hpPct}%` }}
            />
          </div>

          {/* Atomic Energy Bar */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-[11px] font-semibold text-atomic-blue uppercase">
                Atomic Energy
              </span>
              <span className="font-mono text-xs font-semibold text-atomic-blue tabular-nums">
                {hud.atomic}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-sm bg-dark-surface-container-high overflow-hidden border border-dark-outline-variant">
              <div
                className="h-full bg-atomic-blue transition-all duration-150"
                style={{ width: `${hud.atomic}%` }}
              />
            </div>
          </div>
        </section>

        {/* Top-Center: Enemy Boss Health Bar & Destruction Score */}
        <section
          aria-label="Boss status and destruction score"
          className="md:col-span-4 flex flex-col items-center gap-2 pointer-events-auto"
        >
          <div className="w-full p-3.5 rounded-md bg-dark-surface-container-lowest/88 backdrop-blur-sm border border-dark-outline-variant flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-headline text-sm font-bold text-dark-secondary uppercase truncate">
                {mode.bossName}
              </span>
              <span className="font-mono text-xs sm:text-sm font-semibold text-dark-secondary tabular-nums whitespace-nowrap">
                {hud.bossHp.toLocaleString()} / {hud.bossMaxHp.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-3 rounded-sm bg-dark-surface-container-high overflow-hidden border border-dark-outline-variant">
              <div
                className="h-full bg-volcanic-red transition-all duration-150"
                style={{ width: `${bossPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-dark-surface-container-lowest/92 border border-dark-outline-variant">
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-molten-orange" aria-hidden="true" />
              <span className="font-label text-[11px] font-semibold text-dark-on-surface-variant uppercase">
                Destruction
              </span>
            </div>
            <span className="font-mono text-sm font-semibold text-molten-orange tabular-nums">
              {hud.destructionScore.toLocaleString()}
            </span>
            <span className="w-px h-3.5 bg-dark-outline-variant" aria-hidden="true" />
            <span className="font-mono text-sm font-semibold text-dark-on-surface tabular-nums">
              {formatTime(remainingTime)}
            </span>
          </div>
        </section>

        {/* Top-Right: Objectives, Mini-Map & Pause */}
        <section
          aria-label="Mini-map and objectives"
          className="md:col-span-4 flex items-start justify-end gap-3 pointer-events-auto"
        >
          {/* Mission Objectives */}
          <div className="hidden sm:flex flex-1 max-w-[230px] p-3 rounded-md bg-dark-surface-container-lowest/88 backdrop-blur-sm border border-dark-outline-variant flex-col gap-1">
            <span className="font-label text-[11px] font-semibold text-atomic-blue uppercase tracking-wider">
              Objectives
            </span>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-body text-dark-on-surface truncate">{mode.objectiveText}</span>
              <span className="font-mono font-semibold text-dark-secondary shrink-0">BOSS</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-body text-dark-on-surface-variant truncate">
                Destroy {hud.buildingTarget} Buildings
              </span>
              <span className="font-mono font-semibold text-molten-orange tabular-nums shrink-0">
                {hud.buildingsDestroyed} / {hud.buildingTarget}
              </span>
            </div>
          </div>

          {/* Tactical 4x4 Mini-Map */}
          <div
            aria-label="Tokyo Bay Mini-map"
            className="hidden sm:block relative w-24 h-24 rounded-md bg-dark-surface-container-lowest/92 border border-atomic-blue/60 overflow-hidden shrink-0"
          >
            <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 opacity-25">
              {Array.from({ length: 16 }).map((_, idx) => (
                <div key={idx} className="border border-dark-outline-variant" />
              ))}
            </div>
            {/* Player Marker */}
            <span
              className="absolute w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-atomic-blue border border-dark-on-surface transition-all duration-75"
              style={{
                left: `${hud.playerNormX * 100}%`,
                top: `${hud.playerNormY * 100}%`,
              }}
              title={titan.name}
            />
            {/* Boss Marker */}
            <span
              className="absolute w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-volcanic-red border border-dark-on-surface transition-all duration-75"
              style={{
                left: `${hud.bossNormX * 100}%`,
                top: `${hud.bossNormY * 100}%`,
              }}
              title={mode.bossName}
            />
            <span className="absolute bottom-0.5 right-1 font-mono text-[10px] font-semibold text-dark-on-surface-variant">
              {mode.sectorLabel}
            </span>
          </div>

          {/* Pause Button */}
          <button
            type="button"
            aria-label="Pause battle"
            onClick={() => {
              soundEngine.playClick();
              pausedRef.current = !pausedRef.current;
              setPaused(pausedRef.current);
            }}
            className="inline-flex items-center justify-center w-11 h-11 rounded bg-dark-surface-container-lowest/92 text-dark-on-surface border border-dark-outline-variant hover:border-atomic-blue hover:text-dark-primary transition-colors cursor-pointer shrink-0"
          >
            <Pause className="w-5 h-5" />
          </button>
        </section>
      </header>

      {/* Subtle Controls Hint Strip */}
      {save.settings.showHints && !paused && !result && (
        <div className="relative z-10 flex justify-center pointer-events-none">
          <div className="hidden lg:inline-flex items-center gap-4 px-4 py-1 rounded-full bg-dark-surface-container-lowest/75 border border-dark-outline-variant/60 font-mono text-[11px] text-dark-on-surface-variant">
            <span>WASD / Arrows Move</span>
            <span>·</span>
            <span>J Attack</span>
            <span>·</span>
            <span>K Heavy</span>
            <span>·</span>
            <span>L Pulse</span>
            <span>·</span>
            <span>R Roar</span>
            <span>·</span>
            <span>Space Ultimate</span>
          </div>
        </div>
      )}

      {/* BOTTOM HUD ROW: Virtual Joystick + Combat Action Cluster */}
      <footer className="relative z-10 flex flex-wrap items-end justify-between gap-4 p-4 sm:p-5 pointer-events-none">
        {/* Bottom-Left: Virtual Joystick & Defensive Stance */}
        <div className="flex items-end gap-4 pointer-events-auto">
          <div
            ref={joyBaseRef}
            aria-label="Virtual movement joystick"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              joyDraggingRef.current = true;
              updateJoystick(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!joyDraggingRef.current) return;
              updateJoystick(e.clientX, e.clientY);
            }}
            onPointerUp={resetJoystick}
            onPointerCancel={resetJoystick}
            className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-dark-surface-container-lowest/80 border-2 border-dark-outline-variant flex items-center justify-center touch-none cursor-grab active:cursor-grabbing"
          >
            <ChevronUp className="w-4 h-4 text-dark-on-surface-variant absolute top-1.5" aria-hidden="true" />
            <ChevronDown className="w-4 h-4 text-dark-on-surface-variant absolute bottom-1.5" aria-hidden="true" />
            <ChevronLeft className="w-4 h-4 text-dark-on-surface-variant absolute left-1.5" aria-hidden="true" />
            <ChevronRight className="w-4 h-4 text-dark-on-surface-variant absolute right-1.5" aria-hidden="true" />
            <div
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-dark-surface-container-high border-2 border-atomic-blue flex items-center justify-center pointer-events-none"
              style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
            >
              <span className="font-headline text-[11px] font-bold text-dark-on-surface">MOVE</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onPointerDown={() => setBlocking(true)}
              onPointerUp={() => setBlocking(false)}
              onPointerLeave={() => setBlocking(false)}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border font-headline text-xs sm:text-sm font-bold uppercase transition-all cursor-pointer active:scale-95 ${
                hud.blocking
                  ? 'bg-atomic-blue/30 border-atomic-blue text-dark-primary'
                  : 'bg-dark-surface-container-lowest/88 border-dark-outline-variant text-dark-on-surface hover:border-atomic-blue'
              }`}
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
              <span>Block</span>
            </button>
            <button
              type="button"
              onClick={triggerDodge}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-dark-surface-container-lowest/88 border border-dark-outline-variant text-dark-on-surface hover:border-atomic-blue font-headline text-xs sm:text-sm font-bold uppercase transition-all cursor-pointer active:scale-95"
            >
              <Wind className="w-4 h-4" aria-hidden="true" />
              <span>{hud.cooldowns.dodge > 0 ? `${hud.cooldowns.dodge.toFixed(1)}s` : 'Dodge'}</span>
            </button>
          </div>
        </div>

        {/* Bottom-Right: Combat Ability Cluster */}
        <div className="flex items-end gap-3 pointer-events-auto">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={triggerAttack}
              className="flex flex-col items-center justify-center gap-1 w-20 h-16 sm:w-24 sm:h-[72px] rounded-md bg-dark-surface-container-lowest/88 border border-dark-outline-variant text-dark-on-surface hover:border-molten-orange active:scale-95 transition-all cursor-pointer"
            >
              <Hand className="w-5 h-5 text-molten-orange" aria-hidden="true" />
              <span className="font-headline text-[11px] font-bold uppercase">
                {hud.cooldowns.attack > 0.05 ? `${hud.cooldowns.attack.toFixed(1)}s` : 'Attack'}
              </span>
            </button>
            <button
              type="button"
              onClick={triggerHeavy}
              className="flex flex-col items-center justify-center gap-1 w-20 h-16 sm:w-24 sm:h-[72px] rounded-md bg-dark-surface-container-lowest/88 border border-dark-outline-variant text-dark-on-surface hover:border-volcanic-red active:scale-95 transition-all cursor-pointer"
            >
              <Crosshair className="w-5 h-5 text-volcanic-red" aria-hidden="true" />
              <span className="font-headline text-[11px] font-bold uppercase">
                {hud.cooldowns.heavy > 0.05 ? `${hud.cooldowns.heavy.toFixed(1)}s` : 'Heavy'}
              </span>
            </button>
            <button
              type="button"
              onClick={triggerPulse}
              className="flex flex-col items-center justify-center gap-1 w-20 h-16 sm:w-24 sm:h-[72px] rounded-md bg-dark-surface-container-lowest/88 border border-dark-outline-variant text-dark-on-surface hover:border-atomic-blue active:scale-95 transition-all cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-atomic-blue" aria-hidden="true" />
              <span className="font-headline text-[11px] font-bold uppercase">
                {hud.cooldowns.pulse > 0.05 ? `${hud.cooldowns.pulse.toFixed(1)}s` : 'Pulse'}
              </span>
            </button>
            <button
              type="button"
              onClick={triggerRoar}
              className="flex flex-col items-center justify-center gap-1 w-20 h-16 sm:w-24 sm:h-[72px] rounded-md bg-dark-surface-container-lowest/88 border border-dark-outline-variant text-dark-on-surface hover:border-molten-orange active:scale-95 transition-all cursor-pointer"
            >
              <Volume2 className="w-5 h-5 text-molten-orange" aria-hidden="true" />
              <span className="font-headline text-[11px] font-bold uppercase">
                {hud.cooldowns.roar > 0.05 ? `${hud.cooldowns.roar.toFixed(1)}s` : 'Roar'}
              </span>
            </button>
          </div>

          {/* Ultimate Atomic Breath Trigger */}
          <button
            type="button"
            disabled={!atomicReady}
            onClick={triggerAtomicBreath}
            className={`flex flex-col items-center justify-center gap-0.5 w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 transition-all ${
              atomicReady
                ? 'bg-dark-primary-container text-dark-on-primary-container border-dark-primary hover:brightness-110 active:scale-95 cursor-pointer shadow-[0_0_28px_rgba(0,200,255,0.45)]'
                : 'bg-dark-surface-container-high/90 text-dark-on-surface-variant border-dark-outline-variant cursor-not-allowed'
            }`}
          >
            <Zap className="w-7 h-7 fill-current" aria-hidden="true" />
            <span className="font-headline text-xs sm:text-sm font-bold uppercase text-center leading-tight px-2">
              {titan.ultimateName}
            </span>
            <span className="font-mono text-[11px] font-semibold">
              {atomicReady ? 'READY' : `${hud.atomic}%`}
            </span>
          </button>
        </div>
      </footer>

      {/* PAUSE OVERLAY */}
      {paused && !result && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 backdrop-blur-sm p-6">
          <div className="w-full max-w-sm rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-5">
            <div className="text-center">
              <p className="font-label text-xs font-semibold text-atomic-blue uppercase tracking-widest">
                {mode.sectorLabel} • {mode.name}
              </p>
              <h2 className="font-headline text-2xl font-bold text-dark-on-surface uppercase mt-1">
                Battle Paused
              </h2>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  pausedRef.current = false;
                  setPaused(false);
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded bg-dark-primary-container text-dark-on-primary-container font-headline text-sm font-bold uppercase tracking-wider hover:brightness-110 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Resume Battle
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface font-headline text-sm font-bold uppercase tracking-wider hover:border-atomic-blue cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Restart Battle
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onExitMenu();
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant font-headline text-sm font-bold uppercase tracking-wider hover:text-dark-on-surface cursor-pointer"
              >
                <Home className="w-4 h-4" />
                Return to Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / DEFEAT MODAL */}
      {result && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 backdrop-blur-sm p-6">
          <div className="w-full max-w-md rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-5">
            <div className="text-center flex flex-col items-center gap-2">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center border ${
                  result.victory
                    ? 'bg-success/15 border-success text-success'
                    : 'bg-volcanic-red/15 border-volcanic-red text-dark-secondary'
                }`}
              >
                <Trophy className="w-6 h-6" />
              </div>
              <span
                className={`font-label text-xs font-semibold uppercase tracking-widest ${
                  result.victory ? 'text-success' : 'text-dark-secondary'
                }`}
              >
                {result.victory ? 'Sector Secured' : 'Titan Retreated'}
              </span>
              <h2 className="font-headline text-3xl font-extrabold text-dark-on-surface uppercase">
                {result.victory ? 'Victory' : 'Defeat'}
              </h2>
            </div>

            {result.unlockedGhidorah && (
              <div className="rounded bg-molten-orange/15 border border-molten-orange/60 px-4 py-2.5 text-center font-headline text-sm font-bold text-molten-orange uppercase">
                New Titan Unlocked: King Ghidorah
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 p-4 rounded bg-dark-surface-container border border-dark-outline-variant">
              <div>
                <div className="font-label text-[11px] text-dark-on-surface-variant uppercase">
                  Destruction Score
                </div>
                <div className="font-mono text-lg font-semibold text-molten-orange tabular-nums">
                  {result.destructionScore.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="font-label text-[11px] text-dark-on-surface-variant uppercase">
                  Buildings Destroyed
                </div>
                <div className="font-mono text-lg font-semibold text-dark-on-surface tabular-nums">
                  {result.buildingsDestroyed} / {result.buildingTarget}
                </div>
              </div>
              <div>
                <div className="font-label text-[11px] text-dark-on-surface-variant uppercase">
                  Time Elapsed
                </div>
                <div className="font-mono text-lg font-semibold text-dark-on-surface tabular-nums">
                  {formatTime(result.timeElapsed)}
                </div>
              </div>
              <div>
                <div className="font-label text-[11px] text-dark-on-surface-variant uppercase">
                  Damage Dealt
                </div>
                <div className="font-mono text-lg font-semibold text-atomic-blue tabular-nums">
                  {result.damageDealt.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-6 py-2">
              <div className="flex items-center gap-2 font-mono text-base font-semibold text-molten-orange tabular-nums">
                <Coins className="w-5 h-5" /> +{result.coinsEarned.toLocaleString()}
              </div>
              <div className="flex items-center gap-2 font-mono text-base font-semibold text-atomic-blue tabular-nums">
                <Gem className="w-5 h-5" /> +{result.crystalsEarned.toLocaleString()}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="py-3 rounded bg-dark-primary-container text-dark-on-primary-container font-headline text-sm font-bold uppercase tracking-wider hover:brightness-110 cursor-pointer"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onExitMenu();
                }}
                className="py-3 rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface font-headline text-sm font-bold uppercase tracking-wider hover:border-atomic-blue cursor-pointer"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
