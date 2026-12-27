import { useState } from 'react';
import { ArrowLeft, Check, Coins, Gem, Lock, Sparkles, ArrowUpCircle } from 'lucide-react';
import { SaveData, TitanCategory, TitanId, TitanSkinId } from '../types';
import {
  TITAN_ORDER,
  TITANS,
  computeTitanStats,
  getSkinConfig,
  getUpgradeCost,
} from '../data/gameData';
import { TitanImage } from './TitanImage';
import { soundEngine } from '../utils/audio';

interface MonsterCollectionProps {
  save: SaveData;
  onBack: () => void;
  onEquipTitan: (id: TitanId) => void;
  onUpgradeTitan: (id: TitanId) => void;
  onUnlockTitan: (id: TitanId) => void;
  onChangeSkin: (id: TitanId, skin: TitanSkinId) => void;
}

export function MonsterCollection({
  save,
  onBack,
  onEquipTitan,
  onUpgradeTitan,
  onUnlockTitan,
  onChangeSkin,
}: MonsterCollectionProps) {
  const [filter, setFilter] = useState<TitanCategory>('all');
  const [selectedId, setSelectedId] = useState<TitanId>(save.activeTitanId);

  const filteredIds = TITAN_ORDER.filter((id) => {
    if (filter === 'all') return true;
    return TITANS[id].category === filter;
  });

  const selectedTitan = TITANS[selectedId];
  const selectedProgress = save.titanProgress[selectedId];
  const stats = computeTitanStats(selectedId, selectedProgress.level);
  const skinCfg = getSkinConfig(selectedId, selectedProgress.skin);
  const upgradeCost = getUpgradeCost(selectedProgress.level);
  const canAffordUpgrade = save.coins >= upgradeCost;
  const canAffordUnlock =
    !selectedProgress.unlocked &&
    selectedTitan.unlockCostCrystals !== undefined &&
    save.crystals >= selectedTitan.unlockCostCrystals;
  const isEquipped = save.activeTitanId === selectedId;

  const statMax = { hp: 14000, atk: 1200, spd: 100, def: 1200 };

  const filterTabs: { id: TitanCategory; label: string }[] = [
    { id: 'all', label: `All (${TITAN_ORDER.length})` },
    { id: 'apex', label: 'Apex' },
    { id: 'aerial', label: 'Aerial' },
    { id: 'mecha', label: 'Mecha' },
  ];

  return (
    <div className="min-h-screen w-full flex flex-col bg-dark-surface">
      {/* Top Tactical Navigation Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-dark-surface-container-low border-b border-dark-outline-variant">
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Back to Main Menu"
            onClick={() => {
              soundEngine.playClick();
              onBack();
            }}
            className="inline-flex items-center justify-center w-10 h-10 rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface hover:border-atomic-blue hover:text-dark-primary transition-colors duration-150 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-headline text-xl sm:text-2xl font-bold text-dark-on-surface uppercase tracking-wide">
              Monster Collection
            </h1>
            <p className="font-label text-xs font-semibold text-dark-on-surface-variant">
              Select, inspect, and customize unlocked Titans
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div
          role="tablist"
          aria-label="Titan class filters"
          className="inline-flex items-center gap-1 p-1 rounded bg-dark-surface-container border border-dark-outline-variant"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  soundEngine.playClick();
                  setFilter(tab.id);
                }}
                className={`px-4 py-1.5 rounded-sm font-headline text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-dark-primary-container text-dark-on-primary-container'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Currencies */}
        <div className="flex items-center gap-4 px-4 py-2 rounded bg-dark-surface-container border border-dark-outline-variant">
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
      </header>

      {/* Main Split Workspace: Roster Grid + Selected Titan Dossier */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
        {/* Left 7 Columns: Titan Roster Cards */}
        <section
          aria-label="Titan roster"
          className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch content-start"
        >
          {filteredIds.map((id) => {
            const titan = TITANS[id];
            const prog = save.titanProgress[id];
            const active = selectedId === id;
            const equipped = save.activeTitanId === id;
            const cardSkin = getSkinConfig(id, prog.skin);

            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedId(id);
                }}
                className={`text-left rounded-md p-4 flex flex-col gap-2.5 cursor-pointer transition-colors duration-150 ${
                  active
                    ? 'bg-dark-surface-container-high border-2 border-atomic-blue'
                    : 'bg-dark-surface-container border border-dark-outline-variant hover:border-atomic-blue/70'
                }`}
              >
                <div className="relative aspect-video w-full rounded-sm overflow-hidden bg-dark-surface-container-lowest">
                  <TitanImage
                    src={titan.image}
                    alt={`${titan.name} 3D render`}
                    titanId={titan.id}
                    filter={cardSkin.filter}
                    className={`w-full h-full object-cover transition-transform duration-300 ${
                      prog.unlocked ? '' : 'grayscale-[0.5] opacity-75'
                    }`}
                  />
                  {equipped ? (
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-sm bg-dark-primary-container text-dark-on-primary-container uppercase font-label text-xs font-semibold">
                      Equipped
                    </span>
                  ) : prog.unlocked ? (
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-sm bg-dark-surface-container-highest/95 text-dark-on-surface border border-dark-outline-variant uppercase font-label text-xs font-semibold">
                      Unlocked
                    </span>
                  ) : (
                    <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-dark-secondary-container text-dark-on-secondary-container uppercase font-label text-xs font-semibold">
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      Boss Unlock
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 w-full">
                  <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                    {titan.name}
                  </h2>
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      prog.unlocked ? titan.levelBadgeColor : 'text-dark-on-surface-variant'
                    }`}
                  >
                    {prog.unlocked ? `LVL ${prog.level}` : 'LOCKED'}
                  </span>
                </div>
                <p className="font-body text-sm text-dark-on-surface-variant">
                  {titan.tagline}
                </p>
              </button>
            );
          })}
        </section>

        {/* Right 5 Columns: Selected Titan Dossier & Customization */}
        <aside
          aria-label="Selected Titan dossier"
          className="lg:col-span-5 rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col justify-between gap-6"
        >
          <div className="flex flex-col gap-4">
            {/* Preview Stage */}
            <div className="relative aspect-video rounded overflow-hidden bg-dark-surface-container-lowest border border-dark-outline-variant">
              <TitanImage
                src={selectedTitan.image}
                alt={`${selectedTitan.name} preview`}
                titanId={selectedTitan.id}
                filter={skinCfg.filter}
                className="w-full h-full object-cover transition-all duration-300"
              />
              <div className="absolute bottom-3 left-3 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-sm bg-dark-surface-container-lowest/90 border border-dark-outline-variant font-label text-xs font-semibold text-atomic-blue uppercase">
                  {selectedTitan.className}
                </span>
                <span className="px-2.5 py-1 rounded-sm bg-dark-surface-container-lowest/90 border border-dark-outline-variant font-mono text-xs font-semibold text-dark-on-surface tabular-nums">
                  {selectedProgress.unlocked ? `LVL ${selectedProgress.level}` : 'LOCKED'}
                </span>
              </div>
            </div>

            {/* Name & Lore */}
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-2xl font-bold text-dark-on-surface uppercase">
                {selectedTitan.name}
              </h2>
              <p className="font-body text-sm text-dark-on-surface-variant leading-relaxed">
                {selectedTitan.description}
              </p>
            </div>

            {/* Combat Stats */}
            <div className="flex flex-col gap-3 p-4 rounded bg-dark-surface-container border border-dark-outline-variant">
              <div className="flex items-center justify-between gap-4">
                <span className="font-label text-xs font-semibold text-dark-on-surface-variant uppercase w-28">
                  Health
                </span>
                <div className="flex-1 h-2 rounded-full bg-dark-surface-container-lowest overflow-hidden">
                  <div
                    className="h-full bg-success transition-all duration-300"
                    style={{ width: `${Math.min(100, (stats.hp / statMax.hp) * 100)}%` }}
                  />
                </div>
                <span className="font-mono text-sm font-semibold text-dark-on-surface tabular-nums w-16 text-right">
                  {stats.hp.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="font-label text-xs font-semibold text-dark-on-surface-variant uppercase w-28">
                  Attack Power
                </span>
                <div className="flex-1 h-2 rounded-full bg-dark-surface-container-lowest overflow-hidden">
                  <div
                    className="h-full bg-volcanic-red transition-all duration-300"
                    style={{ width: `${Math.min(100, (stats.atk / statMax.atk) * 100)}%` }}
                  />
                </div>
                <span className="font-mono text-sm font-semibold text-dark-on-surface tabular-nums w-16 text-right">
                  {stats.atk.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="font-label text-xs font-semibold text-dark-on-surface-variant uppercase w-28">
                  Speed
                </span>
                <div className="flex-1 h-2 rounded-full bg-dark-surface-container-lowest overflow-hidden">
                  <div
                    className="h-full bg-atomic-blue transition-all duration-300"
                    style={{ width: `${Math.min(100, (stats.spd / statMax.spd) * 100)}%` }}
                  />
                </div>
                <span className="font-mono text-sm font-semibold text-dark-on-surface tabular-nums w-16 text-right">
                  {stats.spd}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="font-label text-xs font-semibold text-dark-on-surface-variant uppercase w-28">
                  Defense
                </span>
                <div className="flex-1 h-2 rounded-full bg-dark-surface-container-lowest overflow-hidden">
                  <div
                    className="h-full bg-molten-orange transition-all duration-300"
                    style={{ width: `${Math.min(100, (stats.def / statMax.def) * 100)}%` }}
                  />
                </div>
                <span className="font-mono text-sm font-semibold text-dark-on-surface tabular-nums w-16 text-right">
                  {stats.def.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Special Abilities & Skins */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2 p-4 rounded bg-dark-surface-container border border-dark-outline-variant">
                <span className="font-label text-xs font-semibold text-dark-primary uppercase">
                  Special Abilities
                </span>
                <ul className="flex flex-col gap-1.5 text-dark-on-surface text-sm">
                  {selectedTitan.abilities.map((ability) => (
                    <li key={ability}>• {ability}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-2 p-4 rounded bg-dark-surface-container border border-dark-outline-variant">
                <span className="font-label text-xs font-semibold text-molten-orange uppercase">
                  Titan Skins
                </span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {selectedTitan.skins.map((skin) => {
                    const active = selectedProgress.skin === skin.id;
                    return (
                      <button
                        key={skin.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onChangeSkin(selectedId, skin.id);
                        }}
                        className={`px-2.5 py-1 rounded-sm font-label text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-dark-primary-container text-dark-on-primary-container'
                            : 'bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:border-atomic-blue'
                        }`}
                      >
                        {skin.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <footer className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-dark-outline-variant">
            {selectedProgress.unlocked ? (
              <>
                <button
                  type="button"
                  disabled={isEquipped}
                  onClick={() => {
                    soundEngine.playClick();
                    onEquipTitan(selectedId);
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded font-headline text-sm font-bold uppercase tracking-wider transition-all ${
                    isEquipped
                      ? 'bg-dark-surface-container-highest text-success border border-success/40 cursor-default'
                      : 'bg-dark-primary-container text-dark-on-primary-container hover:brightness-110 active:scale-95 cursor-pointer'
                  }`}
                >
                  {isEquipped ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Equipped</span>
                    </>
                  ) : (
                    <span>Select Titan</span>
                  )}
                </button>

                <button
                  type="button"
                  disabled={!canAffordUpgrade}
                  onClick={() => {
                    soundEngine.playReward();
                    onUpgradeTitan(selectedId);
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded font-headline text-sm font-bold uppercase tracking-wider border transition-all ${
                    canAffordUpgrade
                      ? 'bg-dark-surface-container-high text-dark-on-surface border-dark-outline-variant hover:border-atomic-blue active:scale-95 cursor-pointer'
                      : 'bg-dark-surface-container text-dark-on-surface-variant/60 border-dark-outline-variant/50 cursor-not-allowed'
                  }`}
                >
                  <ArrowUpCircle className="w-4 h-4 text-molten-orange" aria-hidden="true" />
                  <span>Upgrade ({upgradeCost.toLocaleString()})</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={!canAffordUnlock}
                onClick={() => {
                  soundEngine.playReward();
                  onUnlockTitan(selectedId);
                }}
                className={`sm:col-span-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded font-headline text-sm font-bold uppercase tracking-wider transition-all ${
                  canAffordUnlock
                    ? 'bg-dark-primary-container text-dark-on-primary-container hover:brightness-110 active:scale-95 cursor-pointer'
                    : 'bg-dark-surface-container-high text-dark-on-surface-variant border border-dark-outline-variant cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>
                  Unlock for {selectedTitan.unlockCostCrystals?.toLocaleString() ?? '2,500'} Crystals
                </span>
              </button>
            )}
          </footer>
        </aside>
      </main>
    </div>
  );
}
