/**
 * 关卡进度状态管理
 * 使用 Zustand 管理关卡选择、用户进度、模型解锁等
 */
import { create } from 'zustand';
import type { Level, UserProgress } from '../types/level';
import { LEVELS } from '../data/levels';

/**
 * 本地存储键名
 */
const STORAGE_KEY = 'level_progress';

/**
 * 关卡状态接口
 */
interface LevelState {
  /** 当前关卡ID */
  currentLevelId: string | null;
  /** 所有关卡列表 */
  levels: Level[];
  /** 用户进度列表 */
  userProgress: UserProgress[];
  /** 已解锁的模型ID列表 */
  unlockedModelIds: string[];
  /** 设置当前关卡 */
  setCurrentLevel: (levelId: string | null) => void;
  /** 完成关卡 */
  completeLevel: (levelId: string, stars: number, time: number) => void;
  /** 获取指定关卡的进度 */
  getProgress: (levelId: string) => UserProgress | null;
  /** 解锁模型 */
  unlockModels: (modelIds: string[]) => void;
  /** 从本地存储加载进度 */
  loadProgress: () => void;
  /** 保存进度到本地存储 */
  saveProgress: () => void;
}

/**
 * 初始化用户进度
 * 为所有关卡创建初始进度记录
 */
const initializeProgress = (levels: Level[]): UserProgress[] => {
  const now = Date.now();
  return levels.map((level, index) => ({
    levelId: level.id,
    completed: false,
    stars: 0,
    bestTime: 0,
    unlockedAt: index === 0 ? now : 0,
  }));
};

/**
 * 关卡状态管理 Store
 */
export const useLevelStore = create<LevelState>((set, get) => ({
  currentLevelId: null,
  levels: LEVELS,
  userProgress: [],
  unlockedModelIds: [],

  /**
   * 设置当前关卡
   * @param levelId 关卡ID，传null则取消选择
   */
  setCurrentLevel: (levelId) => {
    set({ currentLevelId: levelId });
  },

  /**
   * 完成关卡并更新进度
   * @param levelId 关卡ID
   * @param stars 获得的星星数量
   * @param time 完成时间（秒）
   */
  completeLevel: (levelId, stars, time) => {
    set((state) => {
      const updatedProgress = state.userProgress.map((progress) => {
        if (progress.levelId === levelId) {
          const newProgress = { ...progress };
          newProgress.completed = true;
          newProgress.stars = Math.max(newProgress.stars, stars);
          newProgress.bestTime = newProgress.bestTime === 0 ? time : Math.min(newProgress.bestTime, time);
          return newProgress;
        }
        return progress;
      });

      const currentLevel = state.levels.find((l) => l.id === levelId);
      let newUnlockedModels = [...state.unlockedModelIds];
      if (currentLevel && currentLevel.unlockRewardModelIds) {
        newUnlockedModels = [...new Set([...newUnlockedModels, ...currentLevel.unlockRewardModelIds])];
      }

      const currentLevelIndex = state.levels.findIndex((l) => l.id === levelId);
      if (currentLevelIndex >= 0 && currentLevelIndex < state.levels.length - 1) {
        const nextLevel = state.levels[currentLevelIndex + 1];
        const nextProgress = updatedProgress.find((p) => p.levelId === nextLevel.id);
        if (nextProgress && nextProgress.unlockedAt === 0) {
          nextProgress.unlockedAt = Date.now();
        }
      }

      return {
        userProgress: updatedProgress,
        unlockedModelIds: newUnlockedModels,
      };
    });

    get().saveProgress();
  },

  /**
   * 获取指定关卡的进度
   * @param levelId 关卡ID
   * @returns 进度记录或null
   */
  getProgress: (levelId) => {
    const state = get();
    return state.userProgress.find((p) => p.levelId === levelId) || null;
  },

  /**
   * 解锁指定模型
   * @param modelIds 要解锁的模型ID列表
   */
  unlockModels: (modelIds) => {
    set((state) => ({
      unlockedModelIds: [...new Set([...state.unlockedModelIds, ...modelIds])],
    }));
    get().saveProgress();
  },

  /**
   * 从本地存储加载进度数据
   */
  loadProgress: () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        set({
          userProgress: data.userProgress || initializeProgress(get().levels),
          unlockedModelIds: data.unlockedModelIds || [],
        });
      } else {
        set({
          userProgress: initializeProgress(get().levels),
        });
      }
    } catch (error) {
      console.error('加载进度失败:', error);
      set({
        userProgress: initializeProgress(get().levels),
      });
    }
  },

  /**
   * 保存进度数据到本地存储
   */
  saveProgress: () => {
    try {
      const state = get();
      const data = {
        userProgress: state.userProgress,
        unlockedModelIds: state.unlockedModelIds,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('保存进度失败:', error);
    }
  },
}));
