import {
  ArrowUpCircle,
  ChevronRight,
  ClipboardList,
  Coins,
  Gamepad2,
  Gem,
  PawPrint,
  Play,
  Power,
  RotateCcw,
  Settings,
  ShieldCheck,
  Trophy,
  User,
} from 'lucide-react';
import { ModalView, SaveData, ScreenView } from '../types';
import {
  ACHIEVEMENTS,
  GAME_MODES,
  HERO_BACKDROP_IMAGE,
  MISSIONS,
  TITAN_ORDER,
  TITANS,
  getAchievementProgress,
  getMissionProgress,
  getUpgradeCost,
} from '../data/gameData';
import { TitanImage } from './TitanImage';
import { soundEngine } from '../utils/audio';

interface MainMenuProps {
  save: SaveData;
  onNavigate: (screen: ScreenView) => void;
  onOpenModal: (modal: ModalView) => void;
  onStartBattle: (modeId?: string) => void;
  onClaimDailyReward: () => void;
}

export function MainMenu({
  save,
  onNavigate,
  onOpenModal,
  onStartBattle,
  onClaimDailyReward,
}: MainMenuProps) {
  const activeTitan = TITANS[save.activeTitanId];
  const activeProgress = save.titanProgress[save.activeTitanId];
  const unlockedCount = TITAN_ORDER.filter((id) => save.titanProgress[id].unlocked).length;
  const activeMode =
    GAME_MODES.find((m) => m.id === save.stats.lastPlayedModeId) ?? GAME_MODES[0];

  const unclaimedReadyMissions = MISSIONS.filter((m) => {
    const prog = getMissionProgress(m, save);
    return prog >= m.target && !save.claimedMissions.includes(m.id);
  }).length;

  const pendingMissionsCount = Math.max(
    unclaimedReadyMissions,
    MISSIONS.filter((m) => !save.claimedMissions.includes(m.id)).length,
  );

  const unlockedAchievements = ACHIEVEMENTS.filter(
    (a) => getAchievementProgress(a, save) >= a.target,
  ).length;

  const canUpgradeAny = TITAN_ORDER.some((id) => {
    const prog = save.titanProgress[id];
    return prog.unlocked && save.coins >= getUpgradeCost(prog.level);
  });

  const handleClick = (fn: () => void) => {
    soundEngine.playClick();
    fn();
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-dark-surface-container-lowest">
      {/* Full-bleed 3D Godzilla behind destroyed city */}
      <TitanImage
        src={HERO_BACKDROP_IMAGE}
        alt="Colossal Godzilla standing behind a burning destroyed city at night with glowing atomic blue dorsal spines"
        titanId="godzilla"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Animated Atomic Energy Aura behind Godzilla */}
      <div
        aria-hidden="true"
        className="atomic-aura pointer-events-none absolute right-1/4 top-1/4 w-96 h-96 rounded-full bg-atomic-blue/20 blur-3xl"
      />

      {/* Directional Dark Scrims for AAA readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-dark-surface-container-lowest/95 via-dark-surface-container-lowest/75 to-dark-surface-container-lowest/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-surface-container-lowest/90 via-transparent to-dark-surface-container-lowest/70"
      />

      {/* Top Header Bar: Player Profile & Currencies */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 py-5">
        <div className="flex items-center gap-4">
          <span
            role="status"
            className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-dark-surface-container-highest/90 text-dark-primary border border-dark-outline-variant uppercase tracking-wider whitespace-nowrap shrink-0"
          >
            <span className="font-label text-xs font-semibold">Build 3.4 • Online</span>
          </span>
          <span className="font-mono text-sm font-semibold text-dark-on-surface-variant hidden sm:inline whitespace-nowrap shrink-0">
            MONARCH TACTICAL NET
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Currencies */}
          <div className="flex items-center gap-4 px-4 py-2 rounded bg-dark-surface-container/90 border border-dark-outline-variant">
            <div className="flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-molten-orange" aria-hidden="true" />
              <span className="font-mono text-sm font-semibold text-dark-on-surface tabular-nums">
                {save.coins.toLocaleString()}
              </span>
            </div>
            <span className="w-px h-4 bg-dark-outline-variant" aria-hidden="true" />
            <div className="flex items-center gap-1.5">
              <Gem className="w-4 h-4 text-atomic-blue" aria-hidden="true" />
              <span className="font-mono text-sm font-semibold text-dark-on-surface tabular-nums">
                {save.crystals.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Player Identity Button */}
          <button
            type="button"
            onClick={() => handleClick(() => onOpenModal('profile'))}
            className="flex items-center gap-2.5 px-3.5 py-1.5 rounded bg-dark-surface-container-high/90 border border-dark-outline-variant hover:border-atomic-blue transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5 text-atomic-blue" aria-hidden="true" />
            <div className="text-left leading-tight">
              <div className="font-headline text-sm font-bold text-dark-on-surface">
                {save.callsign}
              </div>
              <div className="font-label text-[11px] font-semibold text-dark-primary tabular-nums">
                LVL {save.playerLevel} • {save.playerTitle}
              </div>
            </div>
          </button>
        </div>
      </header>

      {/* Main Content Grid: Left Menu Stack + Right Cinematic Focus */}
      <main className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-6 py-4">
        {/* Left Column: Game Title & Main Menu Items */}
        <section className="lg:col-span-5 flex flex-col gap-5 max-w-md">
          {/* Title Lockup */}
          <div className="flex flex-col gap-1">
            <span className="font-headline text-xs font-bold text-dark-secondary uppercase tracking-widest">
              AAA Titan Action
            </span>
            <h1 className="font-display text-[36px] leading-[40px] sm:text-[56px] sm:leading-[60px] font-extrabold text-dark-on-surface uppercase tracking-tight text-balance">
              GODZILLA
            </h1>
            <p className="font-headline text-xl sm:text-2xl font-bold text-atomic-blue uppercase tracking-wider">
              Rise of the Titans
            </p>
          </div>

          {/* Primary Action Pair */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleClick(() => onStartBattle('campaign_ch4'))}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded bg-dark-primary-container text-dark-on-primary-container font-headline text-sm font-bold uppercase tracking-wider transition-transform duration-150 hover:brightness-110 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Start Game</span>
            </button>

            <button
              type="button"
              onClick={() => handleClick(() => onStartBattle(activeMode.id))}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded bg-dark-surface-container-high/95 text-dark-on-surface border border-dark-outline-variant font-headline text-sm font-bold uppercase tracking-wider transition-colors duration-150 hover:border-atomic-blue hover:text-dark-primary active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Continue Game</span>
            </button>
          </div>

          {/* Navigation Menu List (All 8 Required Items) */}
          <nav
            aria-label="Main game menu"
            className="flex flex-col gap-1 bg-dark-surface-container-low/88 backdrop-blur-sm border border-dark-outline-variant rounded-md p-2"
          >
            <button
              type="button"
              onClick={() => handleClick(() => onOpenModal('modes'))}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-sm hover:bg-dark-surface-container-high transition-colors duration-150 group cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <Gamepad2 className="w-5 h-5 text-dark-primary" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-dark-on-surface group-hover:text-dark-primary">
                  Game Modes
                </span>
              </div>
              <span className="font-label text-xs font-semibold text-dark-on-surface-variant">
                {GAME_MODES.length} Modes
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleClick(() => onNavigate('collection'))}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-sm hover:bg-dark-surface-container-high transition-colors duration-150 group cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <PawPrint className="w-5 h-5 text-dark-primary" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-dark-on-surface group-hover:text-dark-primary">
                  Monster Collection
                </span>
              </div>
              <span className="font-mono text-sm font-semibold text-atomic-blue tabular-nums">
                {unlockedCount} / {TITAN_ORDER.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleClick(() => onOpenModal('upgrades'))}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-sm hover:bg-dark-surface-container-high transition-colors duration-150 group cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <ArrowUpCircle className="w-5 h-5 text-molten-orange" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-dark-on-surface group-hover:text-dark-primary">
                  Upgrade Monsters
                </span>
              </div>
              <span className="font-label text-xs font-semibold text-molten-orange">
                {canUpgradeAny ? 'Ready' : 'Check'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleClick(() => onOpenModal('missions'))}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-sm hover:bg-dark-surface-container-high transition-colors duration-150 group cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <ClipboardList className="w-5 h-5 text-dark-primary" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-dark-on-surface group-hover:text-dark-primary">
                  Missions
                </span>
              </div>
              <span
                role="status"
                className="inline-flex items-center justify-center min-w-[26px] px-2 py-0.5 rounded-full bg-dark-primary-container text-dark-on-primary-container font-label text-xs font-bold tabular-nums"
              >
                {unclaimedReadyMissions > 0 ? unclaimedReadyMissions : pendingMissionsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleClick(() => onOpenModal('achievements'))}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-sm hover:bg-dark-surface-container-high transition-colors duration-150 group cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <Trophy className="w-5 h-5 text-dark-on-surface-variant" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-dark-on-surface group-hover:text-dark-primary">
                  Achievements
                </span>
              </div>
              <span className="font-mono text-sm font-semibold text-dark-on-surface-variant tabular-nums">
                {unlockedAchievements} / {ACHIEVEMENTS.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleClick(() => onOpenModal('settings'))}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-sm hover:bg-dark-surface-container-high transition-colors duration-150 group cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <Settings className="w-5 h-5 text-dark-on-surface-variant" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-dark-on-surface group-hover:text-dark-primary">
                  Settings
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-dark-on-surface-variant" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleClick(() => onOpenModal('profile'))}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-sm hover:bg-dark-surface-container-high transition-colors duration-150 group cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <User className="w-5 h-5 text-dark-on-surface-variant" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-dark-on-surface group-hover:text-dark-primary">
                  Player Profile
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-dark-on-surface-variant" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleClick(() => onOpenModal('exit'))}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-sm hover:bg-dark-secondary-container/30 transition-colors duration-150 group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <Power className="w-5 h-5 text-volcanic-red" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-dark-secondary group-hover:text-dark-on-secondary-container">
                  Exit Game
                </span>
              </div>
            </button>
          </nav>
        </section>

        {/* Right Column: Active Campaign / Titan Event Card */}
        <aside className="lg:col-span-7 flex flex-col items-end justify-end self-end">
          <button
            type="button"
            onClick={() => handleClick(() => onStartBattle('campaign_ch4'))}
            className="text-left w-full max-w-sm rounded-md bg-dark-surface-container/90 backdrop-blur-sm border border-dark-outline-variant hover:border-atomic-blue transition-colors duration-150 p-6 flex flex-col gap-2.5 cursor-pointer group"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="font-label text-xs font-semibold text-molten-orange uppercase tracking-wider">
                Active Campaign
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-sm bg-dark-secondary-container text-dark-on-secondary-container uppercase font-label text-xs font-semibold">
                Boss Alert
              </span>
            </div>
            <h2 className="font-headline text-xl font-bold text-dark-on-surface group-hover:text-dark-primary transition-colors">
              Chapter 04: Tokyo Bay
            </h2>
            <p className="font-body text-sm text-dark-on-surface-variant leading-relaxed">
              King Ghidorah has breached the Pacific defense grid. Deploy {activeTitan.name} to intercept before landfall.
            </p>
            <div className="pt-2 flex items-center justify-between text-xs font-mono text-dark-primary border-t border-dark-outline-variant/60">
              <span>REWARD: 9,500 COINS</span>
              <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                DEPLOY <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
          </button>
        </aside>
      </main>

      {/* Bottom Footer Strip */}
      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 py-3.5 border-t border-dark-outline-variant/50 bg-dark-surface-container-lowest/85">
        <div className="flex flex-wrap items-center gap-6">
          <span className="font-label text-xs font-semibold text-dark-on-surface-variant">
            ACTIVE TITAN:{' '}
            <strong className="text-dark-on-surface uppercase">
              {activeTitan.name} (LVL {activeProgress.level})
            </strong>
          </span>

          {save.dailyRewardClaimed ? (
            <span className="font-label text-xs font-semibold text-success hidden sm:inline">
              DAILY REWARD: DAY {save.dailyRewardDay} CLAIMED
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playReward();
                onClaimDailyReward();
              }}
              className="font-label text-xs font-semibold text-dark-on-surface-variant hover:text-molten-orange transition-colors hidden sm:inline cursor-pointer"
            >
              DAILY REWARD:{' '}
              <strong className="text-molten-orange underline decoration-molten-orange/50 underline-offset-2">
                DAY {save.dailyRewardDay} READY (+2,500)
              </strong>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => handleClick(() => onStartBattle(activeMode.id))}
          className="font-mono text-xs sm:text-sm font-semibold text-dark-on-surface-variant hover:text-atomic-blue transition-colors cursor-pointer"
        >
          PRESS ENTER TO DEPLOY
        </button>
      </footer>
    </div>
  );
}
