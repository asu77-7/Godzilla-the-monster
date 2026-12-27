import { useCallback, useEffect, useState } from 'react';
import {
  BattleResult,
  ModalView,
  SaveData,
  ScreenView,
  TitanId,
  TitanSkinId,
} from './types';
import {
  ACHIEVEMENTS,
  DEFAULT_SAVE_DATA,
  GAME_MODES,
  MISSIONS,
  TITANS,
  getUpgradeCost,
  loadSaveData,
  persistSaveData,
} from './data/gameData';
import { MainMenu } from './components/MainMenu';
import { MonsterCollection } from './components/MonsterCollection';
import { GameplayHUD } from './components/GameplayHUD';
import { Modals } from './components/Modals';
import { soundEngine } from './utils/audio';

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<ScreenView>('menu');
  const [activeModeId, setActiveModeId] = useState<string>(
    save.stats.lastPlayedModeId || 'campaign_ch4',
  );
  const [modal, setModal] = useState<ModalView>(null);
  const [standby, setStandby] = useState(false);

  // Sync persistence and audio settings
  useEffect(() => {
    persistSaveData(save);
    soundEngine.configure(save.settings.sfxEnabled, save.settings.volume);
  }, [save]);

  const startBattle = useCallback((modeId?: string) => {
    const targetModeId = modeId ?? activeModeId;
    setActiveModeId(targetModeId);
    setModal(null);
    setStandby(false);
    setScreen('game');
    setSave((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        lastPlayedModeId: targetModeId,
      },
    }));
  }, [activeModeId]);

  // Enter key shortcut to deploy from Main Menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen === 'menu' && !modal && !standby && e.code === 'Enter') {
        soundEngine.playClick();
        startBattle(activeModeId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModeId, modal, screen, standby, startBattle]);

  const handleEquipTitan = useCallback((id: TitanId) => {
    setSave((prev) => {
      if (!prev.titanProgress[id].unlocked) return prev;
      return { ...prev, activeTitanId: id };
    });
  }, []);

  const handleUpgradeTitan = useCallback((id: TitanId) => {
    setSave((prev) => {
      const prog = prev.titanProgress[id];
      if (!prog.unlocked) return prev;
      const cost = getUpgradeCost(prog.level);
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        titanProgress: {
          ...prev.titanProgress,
          [id]: { ...prog, level: prog.level + 1 },
        },
        stats: {
          ...prev.stats,
          upgradesDone: prev.stats.upgradesDone + 1,
        },
      };
    });
  }, []);

  const handleUnlockTitan = useCallback((id: TitanId) => {
    setSave((prev) => {
      const def = TITANS[id];
      const cost = def.unlockCostCrystals ?? 2500;
      if (prev.titanProgress[id].unlocked || prev.crystals < cost) return prev;
      return {
        ...prev,
        crystals: prev.crystals - cost,
        activeTitanId: id,
        titanProgress: {
          ...prev.titanProgress,
          [id]: { ...prev.titanProgress[id], unlocked: true },
        },
      };
    });
  }, []);

  const handleChangeSkin = useCallback((id: TitanId, skin: TitanSkinId) => {
    setSave((prev) => ({
      ...prev,
      titanProgress: {
        ...prev.titanProgress,
        [id]: { ...prev.titanProgress[id], skin },
      },
    }));
  }, []);

  const handleClaimDailyReward = useCallback(() => {
    setSave((prev) => {
      if (prev.dailyRewardClaimed) return prev;
      return {
        ...prev,
        coins: prev.coins + 2500,
        crystals: prev.crystals + 120,
        dailyRewardClaimed: true,
      };
    });
  }, []);

  const handleClaimMission = useCallback((missionId: string) => {
    const mission = MISSIONS.find((m) => m.id === missionId);
    if (!mission) return;
    setSave((prev) => {
      if (prev.claimedMissions.includes(missionId)) return prev;
      return {
        ...prev,
        coins: prev.coins + mission.rewardCoins,
        crystals: prev.crystals + mission.rewardCrystals,
        claimedMissions: [...prev.claimedMissions, missionId],
      };
    });
  }, []);

  const handleClaimAchievement = useCallback((achievementId: string) => {
    const ach = ACHIEVEMENTS.find((a) => a.id === achievementId);
    if (!ach) return;
    setSave((prev) => {
      if (prev.claimedAchievements.includes(achievementId)) return prev;
      return {
        ...prev,
        crystals: prev.crystals + ach.rewardCrystals,
        claimedAchievements: [...prev.claimedAchievements, achievementId],
      };
    });
  }, []);

  const handleBattleComplete = useCallback((result: BattleResult) => {
    setSave((prev) => {
      const nextTitanProgress = { ...prev.titanProgress };
      if (result.unlockedGhidorah) {
        nextTitanProgress.ghidorah = {
          ...nextTitanProgress.ghidorah,
          unlocked: true,
        };
      }
      return {
        ...prev,
        coins: prev.coins + result.coinsEarned,
        crystals: prev.crystals + result.crystalsEarned,
        playerLevel: result.victory ? prev.playerLevel + 1 : prev.playerLevel,
        titanProgress: nextTitanProgress,
        stats: {
          ...prev.stats,
          battlesPlayed: prev.stats.battlesPlayed + 1,
          battlesWon: prev.stats.battlesWon + (result.victory ? 1 : 0),
          buildingsDestroyed: prev.stats.buildingsDestroyed + result.buildingsDestroyed,
          totalDestructionScore: prev.stats.totalDestructionScore + result.destructionScore,
          atomicFired: prev.stats.atomicFired + result.atomicUses,
          ghidorahDefeated:
            prev.stats.ghidorahDefeated ||
            (result.victory && result.modeId === 'campaign_ch4'),
          bestTimeSeconds:
            result.victory &&
            (prev.stats.bestTimeSeconds === null ||
              result.timeElapsed < prev.stats.bestTimeSeconds)
              ? Math.round(result.timeElapsed)
              : prev.stats.bestTimeSeconds,
        },
      };
    });
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<SaveData['settings']>) => {
    setSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const handleUpdateCallsign = useCallback((callsign: string) => {
    setSave((prev) => ({ ...prev, callsign }));
  }, []);

  const handleResetSave = useCallback(() => {
    setSave(DEFAULT_SAVE_DATA);
  }, []);

  const activeMode =
    GAME_MODES.find((m) => m.id === activeModeId) ?? GAME_MODES[0];

  if (standby) {
    return (
      <div className="min-h-screen w-full bg-dark-surface-container-lowest flex flex-col items-center justify-center gap-5 p-6 text-center">
        <p className="font-label text-xs font-semibold uppercase tracking-widest text-atomic-blue">
          Session Saved
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-dark-on-surface uppercase tracking-tight">
          Godzilla: Rise of the Titans
        </h1>
        <p className="font-body text-sm text-dark-on-surface-variant max-w-md">
          Monarch Tactical Net is in standby mode. Resume whenever you are ready to return to Tokyo Bay.
        </p>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setStandby(false);
            setModal(null);
          }}
          className="px-6 py-3 rounded bg-dark-primary-container text-dark-on-primary-container font-headline text-sm font-bold uppercase tracking-wider hover:brightness-110 cursor-pointer"
        >
          Resume Game
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-dark-surface-container-lowest text-dark-on-surface">
      {screen === 'menu' && (
        <MainMenu
          save={save}
          onNavigate={(next) => setScreen(next)}
          onOpenModal={(nextModal) => setModal(nextModal)}
          onStartBattle={startBattle}
          onClaimDailyReward={handleClaimDailyReward}
        />
      )}

      {screen === 'collection' && (
        <MonsterCollection
          save={save}
          onBack={() => setScreen('menu')}
          onEquipTitan={handleEquipTitan}
          onUpgradeTitan={handleUpgradeTitan}
          onUnlockTitan={handleUnlockTitan}
          onChangeSkin={handleChangeSkin}
        />
      )}

      {screen === 'game' && (
        <GameplayHUD
          save={save}
          mode={activeMode}
          onExitMenu={() => setScreen('menu')}
          onBattleComplete={handleBattleComplete}
        />
      )}

      <Modals
        modal={modal}
        save={save}
        onClose={() => setModal(null)}
        onStartMode={(modeId) => startBattle(modeId)}
        onUpgradeTitan={handleUpgradeTitan}
        onClaimMission={handleClaimMission}
        onClaimAchievement={handleClaimAchievement}
        onUpdateSettings={handleUpdateSettings}
        onUpdateCallsign={handleUpdateCallsign}
        onResetSave={handleResetSave}
        onConfirmExit={() => setStandby(true)}
      />
    </div>
  );
}
