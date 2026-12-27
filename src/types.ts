export type ScreenView = 'menu' | 'game' | 'collection';

export type ModalView =
  | null
  | 'modes'
  | 'upgrades'
  | 'missions'
  | 'achievements'
  | 'settings'
  | 'profile'
  | 'exit';

export type TitanId =
  | 'godzilla'
  | 'kong'
  | 'mechagodzilla'
  | 'rodan'
  | 'mothra'
  | 'ghidorah';

export type TitanCategory = 'all' | 'apex' | 'aerial' | 'mecha';

export type TitanSkinId = 'standard' | 'burning' | 'arctic' | 'gold';

export interface TitanSkin {
  id: TitanSkinId;
  label: string;
  filter: string;
  accentColor: string;
  beamColor: string;
  unlockCost?: number;
}

export interface TitanDefinition {
  id: TitanId;
  name: string;
  className: string;
  category: Exclude<TitanCategory, 'all'>;
  tagline: string;
  description: string;
  image: string;
  fallbackGradient: string;
  accentColor: string;
  beamColor: string;
  levelBadgeColor: string;
  baseLevel: number;
  baseStats: {
    hp: number;
    atk: number;
    spd: number;
    def: number;
  };
  abilities: string[];
  ultimateName: string;
  skins: TitanSkin[];
  unlockCostCrystals?: number;
  unlockedByDefault: boolean;
}

export interface TitanProgress {
  level: number;
  unlocked: boolean;
  skin: TitanSkinId;
}

export interface GameModeDefinition {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  bossId: TitanId;
  bossName: string;
  sectorLabel: string;
  buildingTarget: number;
  bossHpMultiplier: number;
  bossDamageMultiplier: number;
  rewardCoins: number;
  rewardCrystals: number;
  timeLimitSeconds?: number;
  objectiveText: string;
}

export interface MissionDefinition {
  id: string;
  title: string;
  description: string;
  target: number;
  metric: 'battles_won' | 'buildings_destroyed' | 'atomic_fired' | 'boss_defeated' | 'upgrades_done';
  rewardCoins: number;
  rewardCrystals: number;
  kind: 'daily' | 'campaign';
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  target: number;
  metric:
    | 'battles_won'
    | 'buildings_destroyed'
    | 'total_destruction'
    | 'titans_unlocked'
    | 'max_titan_level'
    | 'atomic_fired'
    | 'ghidorah_defeated'
    | 'upgrades_done';
  rewardCrystals: number;
  category: 'Combat' | 'Destruction' | 'Collection';
}

export interface GameSettings {
  sfxEnabled: boolean;
  volume: number;
  screenShake: boolean;
  showHints: boolean;
}

export interface PlayerStats {
  battlesPlayed: number;
  battlesWon: number;
  buildingsDestroyed: number;
  totalDestructionScore: number;
  atomicFired: number;
  upgradesDone: number;
  ghidorahDefeated: boolean;
  bestTimeSeconds: number | null;
  lastPlayedModeId: string;
}

export interface SaveData {
  callsign: string;
  playerLevel: number;
  playerTitle: string;
  coins: number;
  crystals: number;
  activeTitanId: TitanId;
  titanProgress: Record<TitanId, TitanProgress>;
  claimedMissions: string[];
  claimedAchievements: string[];
  dailyRewardDay: number;
  dailyRewardClaimed: boolean;
  settings: GameSettings;
  stats: PlayerStats;
}

export interface BattleResult {
  victory: boolean;
  modeId: string;
  modeName: string;
  destructionScore: number;
  buildingsDestroyed: number;
  buildingTarget: number;
  timeElapsed: number;
  damageDealt: number;
  coinsEarned: number;
  crystalsEarned: number;
  unlockedGhidorah: boolean;
  atomicUses: number;
}
