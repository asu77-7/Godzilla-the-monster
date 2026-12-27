import { useEffect, useState } from 'react';
import {
  ArrowUpCircle,
  Check,
  Coins,
  Gem,
  Play,
  Power,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import { ModalView, SaveData, TitanId } from '../types';
import {
  ACHIEVEMENTS,
  GAME_MODES,
  MISSIONS,
  TITAN_ORDER,
  TITANS,
  computeTitanStats,
  getAchievementProgress,
  getMissionProgress,
  getUpgradeCost,
} from '../data/gameData';
import { TitanImage } from './TitanImage';
import { soundEngine } from '../utils/audio';

interface ModalsProps {
  modal: ModalView;
  save: SaveData;
  onClose: () => void;
  onStartMode: (modeId: string) => void;
  onUpgradeTitan: (id: TitanId) => void;
  onClaimMission: (missionId: string) => void;
  onClaimAchievement: (achievementId: string) => void;
  onUpdateSettings: (patch: Partial<SaveData['settings']>) => void;
  onUpdateCallsign: (callsign: string) => void;
  onResetSave: () => void;
  onConfirmExit: () => void;
}

export function Modals({
  modal,
  save,
  onClose,
  onStartMode,
  onUpgradeTitan,
  onClaimMission,
  onClaimAchievement,
  onUpdateSettings,
  onUpdateCallsign,
  onResetSave,
  onConfirmExit,
}: ModalsProps) {
  const [callsignDraft, setCallsignDraft] = useState(save.callsign);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setCallsignDraft(save.callsign);
    setConfirmReset(false);
  }, [modal, save.callsign]);

  if (!modal) return null;

  const titleMap: Record<Exclude<ModalView, null>, { title: string; subtitle: string }> = {
    modes: { title: 'Game Modes', subtitle: 'Select a Tokyo Bay combat operation' },
    upgrades: { title: 'Upgrade Monsters', subtitle: 'Spend Coins to strengthen unlocked Titans' },
    missions: { title: 'Missions', subtitle: 'Complete objectives to earn Coins & Crystals' },
    achievements: { title: 'Achievements', subtitle: 'Long-term combat and destruction milestones' },
    settings: { title: 'Settings', subtitle: 'Audio, visual feedback, and local save controls' },
    profile: { title: 'Player Profile', subtitle: 'Monarch tactical dossier & lifetime stats' },
    exit: { title: 'Exit Game', subtitle: 'Pause your session and enter standby' },
  };

  const info = titleMap[modal];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={info.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          soundEngine.playClick();
          onClose();
        }
      }}
    >
      <div className="w-full max-w-3xl max-h-[88vh] rounded-lg bg-dark-surface-container-low border border-dark-outline-variant flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-dark-outline-variant bg-dark-surface-container">
          <div>
            <h2 className="font-headline text-xl font-bold text-dark-on-surface uppercase tracking-wide">
              {info.title}
            </h2>
            <p className="font-body text-xs text-dark-on-surface-variant">{info.subtitle}</p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface hover:border-atomic-blue cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {modal === 'modes' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {GAME_MODES.map((m) => (
                <div
                  key={m.id}
                  className="rounded-md bg-dark-surface-container border border-dark-outline-variant hover:border-atomic-blue transition-colors p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-label font-semibold text-atomic-blue uppercase">
                        {m.subtitle}
                      </span>
                      <span className="font-mono font-semibold text-dark-on-surface-variant">
                        {m.sectorLabel}
                      </span>
                    </div>
                    <h3 className="font-headline text-lg font-bold text-dark-on-surface">
                      {m.name}
                    </h3>
                    <p className="font-body text-sm text-dark-on-surface-variant">{m.description}</p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-dark-outline-variant/60">
                    <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                      <span className="inline-flex items-center gap-1 text-molten-orange">
                        <Coins className="w-3.5 h-3.5" /> {m.rewardCoins.toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1 text-atomic-blue">
                        <Gem className="w-3.5 h-3.5" /> {m.rewardCrystals}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onStartMode(m.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-dark-primary-container text-dark-on-primary-container font-headline text-xs font-bold uppercase tracking-wider hover:brightness-110 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Deploy
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {modal === 'upgrades' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-mono text-dark-on-surface-variant pb-2">
                <span>AVAILABLE FUNDS</span>
                <span className="inline-flex items-center gap-1.5 text-molten-orange font-semibold tabular-nums">
                  <Coins className="w-4 h-4" /> {save.coins.toLocaleString()} COINS
                </span>
              </div>
              {TITAN_ORDER.filter((id) => save.titanProgress[id].unlocked).map((id) => {
                const titan = TITANS[id];
                const prog = save.titanProgress[id];
                const stats = computeTitanStats(id, prog.level);
                const cost = getUpgradeCost(prog.level);
                const affordable = save.coins >= cost;
                return (
                  <div
                    key={id}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-3.5 rounded-md bg-dark-surface-container border border-dark-outline-variant"
                  >
                    <div className="w-24 aspect-video rounded-sm overflow-hidden shrink-0 bg-dark-surface-container-lowest">
                      <TitanImage
                        src={titan.image}
                        alt={titan.name}
                        titanId={id}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-headline text-base font-bold text-dark-on-surface">
                          {titan.name}
                        </h3>
                        <span className="font-mono text-xs font-semibold text-atomic-blue tabular-nums">
                          LVL {prog.level}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-dark-on-surface-variant tabular-nums mt-0.5">
                        HP {stats.hp.toLocaleString()} · ATK {stats.atk} · SPD {stats.spd} · DEF {stats.def}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!affordable}
                      onClick={() => {
                        soundEngine.playReward();
                        onUpgradeTitan(id);
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded font-headline text-xs font-bold uppercase tracking-wider shrink-0 ${
                        affordable
                          ? 'bg-dark-primary-container text-dark-on-primary-container hover:brightness-110 cursor-pointer'
                          : 'bg-dark-surface-container-high text-dark-on-surface-variant/60 border border-dark-outline-variant/50 cursor-not-allowed'
                      }`}
                    >
                      <ArrowUpCircle className="w-4 h-4" />
                      {cost.toLocaleString()}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {modal === 'missions' && (
            <div className="flex flex-col gap-3">
              {MISSIONS.map((m) => {
                const prog = getMissionProgress(m, save);
                const complete = prog >= m.target;
                const claimed = save.claimedMissions.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 p-4 rounded-md bg-dark-surface-container border border-dark-outline-variant"
                  >
                    <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-label text-[11px] font-semibold uppercase text-atomic-blue">
                          {m.kind}
                        </span>
                        <span className="text-dark-outline-variant">·</span>
                        <span className="font-mono text-xs text-dark-on-surface-variant tabular-nums">
                          {prog} / {m.target}
                        </span>
                      </div>
                      <h3 className="font-headline text-base font-bold text-dark-on-surface">
                        {m.title}
                      </h3>
                      <p className="font-body text-xs text-dark-on-surface-variant">{m.description}</p>
                      <div className="w-full h-1.5 rounded-full bg-dark-surface-container-lowest overflow-hidden mt-1">
                        <div
                          className={`h-full transition-all ${complete ? 'bg-success' : 'bg-atomic-blue'}`}
                          style={{ width: `${Math.min(100, (prog / m.target) * 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                        <span className="text-molten-orange">+{m.rewardCoins.toLocaleString()}</span>
                        <span className="text-atomic-blue">+{m.rewardCrystals}</span>
                      </div>
                      {claimed ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-headline font-bold uppercase text-success">
                          <Check className="w-3.5 h-3.5" /> Claimed
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!complete}
                          onClick={() => {
                            soundEngine.playReward();
                            onClaimMission(m.id);
                          }}
                          className={`px-4 py-1.5 rounded font-headline text-xs font-bold uppercase tracking-wider ${
                            complete
                              ? 'bg-dark-primary-container text-dark-on-primary-container hover:brightness-110 cursor-pointer'
                              : 'bg-dark-surface-container-high text-dark-on-surface-variant border border-dark-outline-variant cursor-not-allowed'
                          }`}
                        >
                          {complete ? 'Claim' : 'In Progress'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {modal === 'achievements' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACHIEVEMENTS.map((a) => {
                const prog = getAchievementProgress(a, save);
                const done = prog >= a.target;
                const claimed = save.claimedAchievements.includes(a.id);
                return (
                  <div
                    key={a.id}
                    className={`p-4 rounded-md border flex flex-col gap-2 ${
                      done
                        ? 'bg-dark-surface-container-high border-success/50'
                        : 'bg-dark-surface-container border-dark-outline-variant'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-molten-orange">
                        <Trophy className="w-3.5 h-3.5" /> {a.category}
                      </span>
                      <span className="font-mono text-xs text-atomic-blue tabular-nums">
                        +{a.rewardCrystals} Gems
                      </span>
                    </div>
                    <h3 className="font-headline text-base font-bold text-dark-on-surface">
                      {a.title}
                    </h3>
                    <p className="font-body text-xs text-dark-on-surface-variant">{a.description}</p>
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="font-mono text-xs text-dark-on-surface-variant tabular-nums">
                        {prog.toLocaleString()} / {a.target.toLocaleString()}
                      </span>
                      {claimed ? (
                        <span className="font-headline text-xs font-bold uppercase text-success">
                          Claimed
                        </span>
                      ) : done ? (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playReward();
                            onClaimAchievement(a.id);
                          }}
                          className="px-3 py-1 rounded bg-success text-dark-surface-container-lowest font-headline text-xs font-bold uppercase cursor-pointer"
                        >
                          Claim
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {modal === 'settings' && (
            <div className="flex flex-col gap-4 max-w-lg">
              <div className="flex items-center justify-between p-4 rounded bg-dark-surface-container border border-dark-outline-variant">
                <div>
                  <div className="font-headline text-sm font-bold text-dark-on-surface">
                    Sound Effects
                  </div>
                  <div className="text-xs text-dark-on-surface-variant">
                    Enable Web Audio combat and UI feedback
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !save.settings.sfxEnabled;
                    onUpdateSettings({ sfxEnabled: next });
                  }}
                  className={`px-4 py-1.5 rounded font-headline text-xs font-bold uppercase cursor-pointer ${
                    save.settings.sfxEnabled
                      ? 'bg-dark-primary-container text-dark-on-primary-container'
                      : 'bg-dark-surface-container-high text-dark-on-surface-variant border border-dark-outline-variant'
                  }`}
                >
                  {save.settings.sfxEnabled ? 'On' : 'Off'}
                </button>
              </div>

              <div className="p-4 rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-headline font-bold text-dark-on-surface">Master Volume</span>
                  <span className="font-mono text-xs text-atomic-blue tabular-nums">
                    {Math.round(save.settings.volume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={save.settings.volume}
                  onChange={(e) => onUpdateSettings({ volume: parseFloat(e.target.value) })}
                  className="accent-atomic-blue w-full cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-4 rounded bg-dark-surface-container border border-dark-outline-variant">
                <div>
                  <div className="font-headline text-sm font-bold text-dark-on-surface">
                    Screen Shake
                  </div>
                  <div className="text-xs text-dark-on-surface-variant">
                    Impact camera tremor during heavy hits and beams
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateSettings({ screenShake: !save.settings.screenShake });
                  }}
                  className={`px-4 py-1.5 rounded font-headline text-xs font-bold uppercase cursor-pointer ${
                    save.settings.screenShake
                      ? 'bg-dark-primary-container text-dark-on-primary-container'
                      : 'bg-dark-surface-container-high text-dark-on-surface-variant border border-dark-outline-variant'
                  }`}
                >
                  {save.settings.screenShake ? 'On' : 'Off'}
                </button>
              </div>

              <div className="flex items-center justify-between p-4 rounded bg-dark-surface-container border border-dark-outline-variant">
                <div>
                  <div className="font-headline text-sm font-bold text-dark-on-surface">
                    Control Hints
                  </div>
                  <div className="text-xs text-dark-on-surface-variant">
                    Show keyboard shortcuts bar during battle
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateSettings({ showHints: !save.settings.showHints });
                  }}
                  className={`px-4 py-1.5 rounded font-headline text-xs font-bold uppercase cursor-pointer ${
                    save.settings.showHints
                      ? 'bg-dark-primary-container text-dark-on-primary-container'
                      : 'bg-dark-surface-container-high text-dark-on-surface-variant border border-dark-outline-variant'
                  }`}
                >
                  {save.settings.showHints ? 'On' : 'Off'}
                </button>
              </div>

              <div className="pt-2 flex items-center justify-between p-4 rounded bg-dark-surface-container border border-dark-secondary-container/60">
                <div>
                  <div className="font-headline text-sm font-bold text-dark-secondary">
                    Reset Progress
                  </div>
                  <div className="text-xs text-dark-on-surface-variant">
                    Restore default coins, levels, and missions
                  </div>
                </div>
                {confirmReset ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetSave();
                        setConfirmReset(false);
                      }}
                      className="px-3 py-1.5 rounded bg-volcanic-red text-white font-headline text-xs font-bold uppercase cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-1.5 rounded bg-dark-surface-container-high text-dark-on-surface font-headline text-xs font-bold uppercase cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="px-3.5 py-1.5 rounded border border-volcanic-red/70 text-dark-secondary font-headline text-xs font-bold uppercase hover:bg-dark-secondary-container/30 cursor-pointer"
                  >
                    Reset Save
                  </button>
                )}
              </div>
            </div>
          )}

          {modal === 'profile' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-4 p-4 rounded-md bg-dark-surface-container border border-dark-outline-variant">
                <div className="w-14 h-14 rounded-md bg-dark-primary-container/20 border border-atomic-blue flex items-center justify-center">
                  <ShieldCheck className="w-8 h-8 text-atomic-blue" />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label
                    htmlFor="callsign-input"
                    className="font-label text-xs font-semibold text-dark-on-surface-variant uppercase"
                  >
                    Player Callsign
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      id="callsign-input"
                      type="text"
                      maxLength={18}
                      value={callsignDraft}
                      onChange={(e) => setCallsignDraft(e.target.value.toUpperCase())}
                      className="flex-1 px-3 py-1.5 rounded bg-dark-surface-container-lowest border border-dark-outline-variant font-mono text-sm font-semibold text-dark-on-surface focus:border-atomic-blue"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = callsignDraft.trim();
                        if (clean) {
                          soundEngine.playClick();
                          onUpdateCallsign(clean);
                        }
                      }}
                      className="px-4 py-1.5 rounded bg-dark-primary-container text-dark-on-primary-container font-headline text-xs font-bold uppercase cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded bg-dark-surface-container border border-dark-outline-variant">
                  <div className="font-label text-[11px] text-dark-on-surface-variant uppercase">
                    Battles Won
                  </div>
                  <div className="font-mono text-xl font-semibold text-success tabular-nums mt-1">
                    {save.stats.battlesWon}
                  </div>
                </div>
                <div className="p-4 rounded bg-dark-surface-container border border-dark-outline-variant">
                  <div className="font-label text-[11px] text-dark-on-surface-variant uppercase">
                    Buildings Razed
                  </div>
                  <div className="font-mono text-xl font-semibold text-molten-orange tabular-nums mt-1">
                    {save.stats.buildingsDestroyed}
                  </div>
                </div>
                <div className="p-4 rounded bg-dark-surface-container border border-dark-outline-variant">
                  <div className="font-label text-[11px] text-dark-on-surface-variant uppercase">
                    Total Destruction
                  </div>
                  <div className="font-mono text-lg font-semibold text-dark-on-surface tabular-nums mt-1">
                    {save.stats.totalDestructionScore.toLocaleString()}
                  </div>
                </div>
                <div className="p-4 rounded bg-dark-surface-container border border-dark-outline-variant">
                  <div className="font-label text-[11px] text-dark-on-surface-variant uppercase">
                    Ultimates Fired
                  </div>
                  <div className="font-mono text-xl font-semibold text-atomic-blue tabular-nums mt-1">
                    {save.stats.atomicFired}
                  </div>
                </div>
              </div>
            </div>
          )}

          {modal === 'exit' && (
            <div className="flex flex-col items-center text-center gap-4 py-4">
              <div className="w-12 h-12 rounded-full bg-dark-secondary-container/40 border border-volcanic-red flex items-center justify-center text-dark-secondary">
                <Power className="w-6 h-6" />
              </div>
              <p className="font-body text-sm text-dark-on-surface-variant max-w-sm">
                All Titan progress, coins, unlocked skins, and mission history are automatically saved in your browser.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onConfirmExit();
                  }}
                  className="px-5 py-2.5 rounded bg-volcanic-red text-white font-headline text-xs font-bold uppercase tracking-wider hover:brightness-110 cursor-pointer"
                >
                  Enter Standby
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onClose();
                  }}
                  className="px-5 py-2.5 rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface font-headline text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
