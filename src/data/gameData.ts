import {
  AchievementDefinition,
  GameModeDefinition,
  MissionDefinition,
  SaveData,
  TitanDefinition,
  TitanId,
  TitanSkinId,
} from '../types';

export const HERO_BACKDROP_IMAGE = '/src/assets/images/hero_godzilla_city_1798376812049.jpg';
export const BATTLE_BACKDROP_IMAGE = '/src/assets/images/hud_battle_scene_1798376810020.jpg';

export const TITANS: Record<TitanId, TitanDefinition> = {
  godzilla: {
    id: 'godzilla',
    name: 'Godzilla',
    className: 'Apex Alpha',
    category: 'apex',
    tagline: 'King of the Monsters • Atomic Breath & Nuclear Pulse',
    description:
      'Ancient apex predator powered by a biological nuclear reactor. Unmatched beam damage and armored resilience.',
    image: '/src/assets/images/monster_godzilla_1798376812643.jpg',
    fallbackGradient: 'from-cyan-950 via-slate-900 to-slate-950',
    accentColor: '#00C8FF',
    beamColor: '#00C8FF',
    levelBadgeColor: 'text-atomic-blue',
    baseLevel: 18,
    baseStats: { hp: 10000, atk: 940, spd: 64, def: 890 },
    abilities: ['Atomic Breath', 'Nuclear Pulse', 'Tail Smash'],
    ultimateName: 'Atomic Breath',
    unlockedByDefault: true,
    skins: [
      { id: 'standard', label: 'Standard', filter: 'none', accentColor: '#00C8FF', beamColor: '#00C8FF' },
      {
        id: 'burning',
        label: 'Burning',
        filter: 'sepia(0.55) hue-rotate(-32deg) saturate(2.1) contrast(1.08)',
        accentColor: '#FF8E2C',
        beamColor: '#FF6B1A',
      },
      {
        id: 'arctic',
        label: 'Arctic',
        filter: 'brightness(1.12) saturate(1.25) hue-rotate(15deg)',
        accentColor: '#99DEFF',
        beamColor: '#B8F2FF',
      },
    ],
  },
  kong: {
    id: 'kong',
    name: 'King Kong',
    className: 'Hollow Earth',
    category: 'apex',
    tagline: 'Hollow Earth Guardian • Charged Battle Axe',
    description:
      'Agile Titan brawler wielding an ancient dorsal-plate battle axe that absorbs enemy atomic energy.',
    image: '/src/assets/images/monster_kong_1798376811809.jpg',
    fallbackGradient: 'from-amber-950 via-stone-900 to-slate-950',
    accentColor: '#FF8E2C',
    beamColor: '#38BDF8',
    levelBadgeColor: 'text-molten-orange',
    baseLevel: 14,
    baseStats: { hp: 8600, atk: 880, spd: 86, def: 740 },
    abilities: ['Charged Axe Cleave', 'Seismic Slam', 'Grapple Throw'],
    ultimateName: 'Axe Overcharge',
    unlockedByDefault: true,
    skins: [
      { id: 'standard', label: 'Standard', filter: 'none', accentColor: '#FF8E2C', beamColor: '#38BDF8' },
      {
        id: 'burning',
        label: 'Volcanic',
        filter: 'sepia(0.4) hue-rotate(-25deg) saturate(1.85)',
        accentColor: '#E32F20',
        beamColor: '#FF8E2C',
      },
      {
        id: 'arctic',
        label: 'Frostbite',
        filter: 'saturate(0.75) hue-rotate(165deg) brightness(1.08)',
        accentColor: '#99DEFF',
        beamColor: '#99DEFF',
      },
    ],
  },
  mechagodzilla: {
    id: 'mechagodzilla',
    name: 'Mechagodzilla',
    className: 'Apex Cybernetic',
    category: 'mecha',
    tagline: 'Apex Cybernetic Unit • Proton Scream Beam',
    description:
      'Titanium-plated bio-mechanical destroyer armed with a Proton Scream cannon and shoulder missile pods.',
    image: '/src/assets/images/monster_mechagodzilla_1798376811958.jpg',
    fallbackGradient: 'from-red-950 via-zinc-900 to-slate-950',
    accentColor: '#E32F20',
    beamColor: '#FF3B30',
    levelBadgeColor: 'text-dark-secondary',
    baseLevel: 12,
    baseStats: { hp: 9100, atk: 920, spd: 72, def: 950 },
    abilities: ['Proton Scream', 'Missile Barrage', 'Jet Thruster Dash'],
    ultimateName: 'Proton Scream',
    unlockedByDefault: true,
    skins: [
      { id: 'standard', label: 'Standard', filter: 'none', accentColor: '#E32F20', beamColor: '#FF3B30' },
      {
        id: 'burning',
        label: 'Overdrive',
        filter: 'saturate(1.6) contrast(1.15) hue-rotate(10deg)',
        accentColor: '#FF8E2C',
        beamColor: '#FF8E2C',
      },
      {
        id: 'arctic',
        label: 'Chrome',
        filter: 'grayscale(0.55) brightness(1.22) contrast(1.1)',
        accentColor: '#99DEFF',
        beamColor: '#00C8FF',
      },
    ],
  },
  rodan: {
    id: 'rodan',
    name: 'Rodan',
    className: 'Volcanic Aerial',
    category: 'aerial',
    tagline: 'Fire Demon • Supersonic Magma Dive',
    description:
      'Born from magma chambers, Rodan shreds cities with supersonic shockwaves and blazing wing strikes.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDHNziOBZWl7OPoP-6Q_TidVEBLY-7EQfzd1vq-ZPLll2UFrSe3-lCSZu9MU2xXLbJy49FyVgkCbMdfme3QV6RI4CsuYVUAn7iqPG9pj6Q4eEVB_HvHrLlVp-CUjGMRsEVILovKlluilhpTAm-zgYHePWZ75huocGxc9esyiARmmQZL5X9gY2h2dZs4ZiDYmF72Pcq6jsGLxC7qU4myJzEnZRoxy9_94fqspyyjC2qDiBdKTMxqxw',
    fallbackGradient: 'from-orange-950 via-red-950 to-slate-950',
    accentColor: '#FF8E2C',
    beamColor: '#FF5E1A',
    levelBadgeColor: 'text-molten-orange',
    baseLevel: 10,
    baseStats: { hp: 7400, atk: 810, spd: 96, def: 650 },
    abilities: ['Supersonic Dive', 'Magma Wing Sweep', 'Thermal Gust'],
    ultimateName: 'Magma Tempest',
    unlockedByDefault: true,
    skins: [
      { id: 'standard', label: 'Standard', filter: 'none', accentColor: '#FF8E2C', beamColor: '#FF5E1A' },
      {
        id: 'burning',
        label: 'Solar',
        filter: 'brightness(1.15) saturate(1.85) hue-rotate(-15deg)',
        accentColor: '#FFB800',
        beamColor: '#FFD166',
      },
      {
        id: 'arctic',
        label: 'Obsidian',
        filter: 'grayscale(0.6) contrast(1.25) brightness(0.92)',
        accentColor: '#99DEFF',
        beamColor: '#00C8FF',
      },
    ],
  },
  mothra: {
    id: 'mothra',
    name: 'Mothra',
    className: 'Bio-Guardian',
    category: 'aerial',
    tagline: 'Queen of the Monsters • God Rays & Silk Bind',
    description:
      'Bioluminescent Titan capable of blinding God Rays, restorative aura pulses, and high-speed aerial stingers.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCRIR6auSL2P1VJ3N5-D2OmrGuTJ2QocWzEaEaFCAkNs4sCNz91NcS9aaEg-iWQ5JFAcy8nbJNLYZ-z9BCdc0mjIFUQ7IuwZVA6oAi5gjtvIQuP5BC9-gwtmZtxpm-ykPlcD0VRMrPOAdtAr8-WyvUHr6FYbE0NIHzaz0nXvi6Wn2Nb2OE5KQqQcXvKhib_Gbl-fFpYmduvm-U2dMqJNvToQPEeVIrYj7knl7RNielZO_DA9QNthWxx',
    fallbackGradient: 'from-sky-950 via-teal-950 to-slate-950',
    accentColor: '#2EE59D',
    beamColor: '#7DF9FF',
    levelBadgeColor: 'text-atomic-blue',
    baseLevel: 11,
    baseStats: { hp: 7200, atk: 760, spd: 92, def: 680 },
    abilities: ['God Rays', 'Silk Restraint', 'Bio-Regeneration'],
    ultimateName: 'God Rays',
    unlockedByDefault: true,
    skins: [
      { id: 'standard', label: 'Standard', filter: 'none', accentColor: '#2EE59D', beamColor: '#7DF9FF' },
      {
        id: 'burning',
        label: 'Phoenix',
        filter: 'sepia(0.5) hue-rotate(-30deg) saturate(2)',
        accentColor: '#FF8E2C',
        beamColor: '#FFB800',
      },
      {
        id: 'arctic',
        label: 'Celestial',
        filter: 'brightness(1.2) saturate(1.25) hue-rotate(25deg)',
        accentColor: '#99DEFF',
        beamColor: '#E0F7FF',
      },
    ],
  },
  ghidorah: {
    id: 'ghidorah',
    name: 'King Ghidorah',
    className: 'Alien Destroyer',
    category: 'aerial',
    tagline: 'Three-Headed Destroyer • Gravity Beams',
    description:
      'Three-headed cosmic apex Titan. Defeat Chapter 04 Boss or spend 2,500 Energy Crystals to unlock.',
    image: '/src/assets/images/monster_ghidorah_1798376811853.jpg',
    fallbackGradient: 'from-yellow-950 via-amber-950 to-slate-950',
    accentColor: '#FFD166',
    beamColor: '#FFD166',
    levelBadgeColor: 'text-dark-on-surface-variant',
    baseLevel: 16,
    baseStats: { hp: 11200, atk: 990, spd: 82, def: 870 },
    abilities: ['Triple Gravity Beam', 'Hurricane Wing', 'Bio-Electric Storm'],
    ultimateName: 'Gravity Beams',
    unlockedByDefault: false,
    unlockCostCrystals: 2500,
    skins: [
      { id: 'standard', label: 'Standard', filter: 'none', accentColor: '#FFD166', beamColor: '#FFD166' },
      {
        id: 'burning',
        label: 'Eclipse',
        filter: 'hue-rotate(-35deg) saturate(2.1) contrast(1.15)',
        accentColor: '#E32F20',
        beamColor: '#FF6B1A',
      },
      {
        id: 'arctic',
        label: 'Stormborn',
        filter: 'hue-rotate(150deg) saturate(1.3) brightness(1.1)',
        accentColor: '#00C8FF',
        beamColor: '#00C8FF',
      },
    ],
  },
};

export const TITAN_ORDER: TitanId[] = [
  'godzilla',
  'kong',
  'mechagodzilla',
  'rodan',
  'mothra',
  'ghidorah',
];

export function computeTitanStats(titanId: TitanId, level: number) {
  const def = TITANS[titanId];
  const delta = Math.max(0, level - def.baseLevel);
  return {
    hp: Math.round(def.baseStats.hp * (1 + delta * 0.08)),
    atk: Math.round(def.baseStats.atk * (1 + delta * 0.07)),
    spd: Math.min(99, Math.round(def.baseStats.spd + delta * 1.5)),
    def: Math.round(def.baseStats.def * (1 + delta * 0.07)),
  };
}

export function getUpgradeCost(level: number) {
  return Math.round(3200 + (level - 9) * 1400);
}

export const GAME_MODES: GameModeDefinition[] = [
  {
    id: 'campaign_ch4',
    name: 'Chapter 04: Tokyo Bay',
    subtitle: 'Story Campaign · Boss Alert',
    description:
      'King Ghidorah has breached the Pacific defense grid. Intercept the three-headed destroyer before landfall.',
    bossId: 'ghidorah',
    bossName: 'King Ghidorah',
    sectorLabel: 'SEC-04',
    buildingTarget: 20,
    bossHpMultiplier: 1,
    bossDamageMultiplier: 1,
    rewardCoins: 9500,
    rewardCrystals: 320,
    objectiveText: 'Defeat King Ghidorah',
  },
  {
    id: 'boss_rush',
    name: 'Apex Boss Rush',
    subtitle: 'High Intensity · Hardcore',
    description: 'Face an enraged, overcharged Mechagodzilla prototype inside the burning bay perimeter.',
    bossId: 'mechagodzilla',
    bossName: 'Apex Mechagodzilla',
    sectorLabel: 'SEC-07',
    buildingTarget: 15,
    bossHpMultiplier: 1.25,
    bossDamageMultiplier: 1.22,
    rewardCoins: 14000,
    rewardCrystals: 480,
    objectiveText: 'Neutralize Mechagodzilla',
  },
  {
    id: 'city_rampage',
    name: 'City Rampage',
    subtitle: 'Destruction Run · Timed',
    description: 'Level the skyline of Tokyo Bay before evacuation timers expire while fending off Rodan.',
    bossId: 'rodan',
    bossName: 'Fire Demon Rodan',
    sectorLabel: 'SEC-02',
    buildingTarget: 24,
    bossHpMultiplier: 0.78,
    bossDamageMultiplier: 0.85,
    rewardCoins: 8200,
    rewardCrystals: 220,
    timeLimitSeconds: 180,
    objectiveText: 'Raze 24 Buildings & Defeat Rodan',
  },
  {
    id: 'hollow_duel',
    name: 'Alpha Showdown',
    subtitle: 'Rival Clash · Standard',
    description: 'Settle the ancient rivalry against King Kong in a brutal close-quarters harbor brawl.',
    bossId: 'kong',
    bossName: 'King Kong',
    sectorLabel: 'SEC-05',
    buildingTarget: 12,
    bossHpMultiplier: 0.92,
    bossDamageMultiplier: 1.05,
    rewardCoins: 7600,
    rewardCrystals: 210,
    objectiveText: 'Defeat King Kong',
  },
  {
    id: 'sky_siege',
    name: 'Skyfall Siege',
    subtitle: 'Aerial Assault · Elite',
    description: 'Mothra descends with blinding God Rays. Dodge solar beams and break her defensive guard.',
    bossId: 'mothra',
    bossName: 'Queen Mothra',
    sectorLabel: 'SEC-09',
    buildingTarget: 14,
    bossHpMultiplier: 0.88,
    bossDamageMultiplier: 0.95,
    rewardCoins: 7800,
    rewardCrystals: 240,
    objectiveText: 'Outlast & Defeat Mothra',
  },
  {
    id: 'training_bay',
    name: 'Tactical Skirmish',
    subtitle: 'Practice Arena · Low Risk',
    description: 'Test any Titan moveset, combo timing, dodge windows, and Atomic Breath charges freely.',
    bossId: 'kong',
    bossName: 'Hologram Kong',
    sectorLabel: 'SIM-01',
    buildingTarget: 10,
    bossHpMultiplier: 0.65,
    bossDamageMultiplier: 0.55,
    rewardCoins: 3500,
    rewardCrystals: 90,
    objectiveText: 'Complete Combat Simulation',
  },
];

export const MISSIONS: MissionDefinition[] = [
  {
    id: 'm_atomic_3',
    title: 'Atomic Surge',
    description: 'Unleash Atomic Breath or your Titan ultimate 3 times in battle.',
    target: 3,
    metric: 'atomic_fired',
    rewardCoins: 4500,
    rewardCrystals: 150,
    kind: 'daily',
  },
  {
    id: 'm_buildings_20',
    title: 'Skyline Demolition',
    description: 'Destroy 20 structures across Tokyo Bay sectors.',
    target: 20,
    metric: 'buildings_destroyed',
    rewardCoins: 5000,
    rewardCrystals: 180,
    kind: 'daily',
  },
  {
    id: 'm_win_1',
    title: 'Alpha Dominance',
    description: 'Win 1 battle in any combat mode.',
    target: 1,
    metric: 'battles_won',
    rewardCoins: 3800,
    rewardCrystals: 120,
    kind: 'daily',
  },
  {
    id: 'm_upgrade_1',
    title: 'Reactor Calibration',
    description: 'Upgrade any unlocked Titan at least once.',
    target: 1,
    metric: 'upgrades_done',
    rewardCoins: 3000,
    rewardCrystals: 100,
    kind: 'campaign',
  },
  {
    id: 'm_ghidorah',
    title: 'Fall of the False King',
    description: 'Defeat King Ghidorah in Chapter 04: Tokyo Bay.',
    target: 1,
    metric: 'boss_defeated',
    rewardCoins: 12000,
    rewardCrystals: 500,
    kind: 'campaign',
  },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'a_first_win',
    title: 'First Landfall',
    description: 'Win your first Titan clash.',
    target: 1,
    metric: 'battles_won',
    rewardCrystals: 120,
    category: 'Combat',
  },
  {
    id: 'a_veteran',
    title: 'Apex Veteran',
    description: 'Win 5 Titan battles.',
    target: 5,
    metric: 'battles_won',
    rewardCrystals: 300,
    category: 'Combat',
  },
  {
    id: 'a_ghidorah',
    title: 'Usurper Slain',
    description: 'Defeat King Ghidorah and unlock him in your roster.',
    target: 1,
    metric: 'ghidorah_defeated',
    rewardCrystals: 500,
    category: 'Combat',
  },
  {
    id: 'a_demolition_20',
    title: 'Wrecking Crew',
    description: 'Collapse 20 skyscrapers in Tokyo Bay.',
    target: 20,
    metric: 'buildings_destroyed',
    rewardCrystals: 150,
    category: 'Destruction',
  },
  {
    id: 'a_demolition_60',
    title: 'Earthshaker',
    description: 'Collapse 60 skyscrapers across all sorties.',
    target: 60,
    metric: 'buildings_destroyed',
    rewardCrystals: 350,
    category: 'Destruction',
  },
  {
    id: 'a_score_2m',
    title: 'Billion-Yen Storm',
    description: 'Reach 2,000,000 cumulative destruction score.',
    target: 2000000,
    metric: 'total_destruction',
    rewardCrystals: 280,
    category: 'Destruction',
  },
  {
    id: 'a_atomic_5',
    title: 'Blue Horizon',
    description: 'Fire 5 ultimate beams in combat.',
    target: 5,
    metric: 'atomic_fired',
    rewardCrystals: 200,
    category: 'Combat',
  },
  {
    id: 'a_full_roster',
    title: 'Monarch Sovereign',
    description: 'Unlock all 6 Titans in the collection.',
    target: 6,
    metric: 'titans_unlocked',
    rewardCrystals: 600,
    category: 'Collection',
  },
  {
    id: 'a_upgrade_3',
    title: 'Peak Evolution',
    description: 'Perform 3 Titan upgrades.',
    target: 3,
    metric: 'upgrades_done',
    rewardCrystals: 180,
    category: 'Collection',
  },
  {
    id: 'a_lvl_20',
    title: 'Omega Form',
    description: 'Level any Titan to Level 20.',
    target: 20,
    metric: 'max_titan_level',
    rewardCrystals: 260,
    category: 'Collection',
  },
];

export const DEFAULT_SAVE_DATA: SaveData = {
  callsign: 'KAIJU_PRIME',
  playerLevel: 42,
  playerTitle: 'APEX',
  coins: 48250,
  crystals: 1420,
  activeTitanId: 'godzilla',
  titanProgress: {
    godzilla: { level: 18, unlocked: true, skin: 'standard' },
    kong: { level: 14, unlocked: true, skin: 'standard' },
    mechagodzilla: { level: 12, unlocked: true, skin: 'standard' },
    rodan: { level: 10, unlocked: true, skin: 'standard' },
    mothra: { level: 11, unlocked: true, skin: 'standard' },
    ghidorah: { level: 16, unlocked: false, skin: 'standard' },
  },
  claimedMissions: [],
  claimedAchievements: [],
  dailyRewardDay: 5,
  dailyRewardClaimed: false,
  settings: {
    sfxEnabled: true,
    volume: 0.65,
    screenShake: true,
    showHints: true,
  },
  stats: {
    battlesPlayed: 14,
    battlesWon: 11,
    buildingsDestroyed: 18,
    totalDestructionScore: 1284500,
    atomicFired: 2,
    upgradesDone: 0,
    ghidorahDefeated: false,
    bestTimeSeconds: 142,
    lastPlayedModeId: 'campaign_ch4',
  },
};

export const STORAGE_KEY = 'godzilla_rise_of_titans_save_v1';

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE_DATA;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...DEFAULT_SAVE_DATA,
      ...parsed,
      titanProgress: {
        ...DEFAULT_SAVE_DATA.titanProgress,
        ...(parsed.titanProgress ?? {}),
      },
      settings: {
        ...DEFAULT_SAVE_DATA.settings,
        ...(parsed.settings ?? {}),
      },
      stats: {
        ...DEFAULT_SAVE_DATA.stats,
        ...(parsed.stats ?? {}),
      },
    };
  } catch {
    return DEFAULT_SAVE_DATA;
  }
}

export function persistSaveData(data: SaveData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getSkinConfig(titanId: TitanId, skinId: TitanSkinId) {
  const titan = TITANS[titanId];
  return titan.skins.find((s) => s.id === skinId) ?? titan.skins[0];
}

export function getMissionProgress(mission: MissionDefinition, save: SaveData): number {
  switch (mission.metric) {
    case 'battles_won':
      return Math.min(mission.target, Math.max(0, save.stats.battlesWon - 11));
    case 'buildings_destroyed':
      return Math.min(mission.target, save.stats.buildingsDestroyed);
    case 'atomic_fired':
      return Math.min(mission.target, save.stats.atomicFired);
    case 'boss_defeated':
      return save.stats.ghidorahDefeated ? 1 : 0;
    case 'upgrades_done':
      return Math.min(mission.target, save.stats.upgradesDone);
  }
}

export function getAchievementProgress(achievement: AchievementDefinition, save: SaveData): number {
  switch (achievement.metric) {
    case 'battles_won':
      return Math.min(achievement.target, save.stats.battlesWon);
    case 'buildings_destroyed':
      return Math.min(achievement.target, save.stats.buildingsDestroyed);
    case 'total_destruction':
      return Math.min(achievement.target, save.stats.totalDestructionScore);
    case 'titans_unlocked':
      return TITAN_ORDER.filter((id) => save.titanProgress[id].unlocked).length;
    case 'max_titan_level':
      return Math.max(...TITAN_ORDER.map((id) => save.titanProgress[id].level));
    case 'atomic_fired':
      return Math.min(achievement.target, save.stats.atomicFired);
    case 'ghidorah_defeated':
      return save.stats.ghidorahDefeated ? 1 : 0;
    case 'upgrades_done':
      return Math.min(achievement.target, save.stats.upgradesDone);
  }
}
