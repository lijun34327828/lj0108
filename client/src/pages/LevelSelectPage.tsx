import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Star, Trophy, Box, ChevronRight, CheckCircle } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { useLevelStore } from '../store/useLevelStore';
import { LEVELS, DIFFICULTY_LABELS } from '../data/levels';
import { MODELS } from '../data/models';
import type { Level as LevelType } from '../types/level';

interface LevelCardProps {
  level: LevelType;
  index: number;
  isUnlocked: boolean;
  isCompleted: boolean;
  stars: number;
  bestTime: number;
  onSelect: () => void;
}

const LevelCard: React.FC<LevelCardProps> = ({
  level,
  index,
  isUnlocked,
  isCompleted,
  stars,
  bestTime,
  onSelect,
}) => {
  const [showLockTooltip, setShowLockTooltip] = useState(false);

  const progressPercentage = useMemo(() => {
    if (isCompleted) {
      return (stars / 3) * 100;
    }
    return 0;
  }, [isCompleted, stars]);

  const handleClick = () => {
    if (!isUnlocked) {
      setShowLockTooltip(true);
      setTimeout(() => setShowLockTooltip(false), 2000);
      return;
    }
    onSelect();
  };

  const formatTime = (seconds: number): string => {
    if (seconds === 0) return '--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative">
      <Card hover border className={`relative overflow-hidden ${!isUnlocked ? 'opacity-70' : ''}`}>
        <div
          onClick={handleClick}
          className="absolute inset-0 cursor-pointer"
          aria-label={`选择关卡 ${level.name}`}
        />

        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className={`
                w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold
                ${isCompleted
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : isUnlocked
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  : 'bg-slate-700 text-slate-500 border border-slate-600'
                }
              `}
            >
              {isCompleted ? <CheckCircle className="w-6 h-6" /> : index + 1}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{level.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs px-2 py-0.5 bg-slate-700 rounded text-slate-400">
                  {DIFFICULTY_LABELS[level.difficulty] || '未知'}
                </span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= level.difficulty
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {!isUnlocked && (
            <div className="text-slate-500">
              <Lock className="w-6 h-6" />
            </div>
          )}

          {isUnlocked && (
            <ChevronRight className="w-5 h-5 text-slate-500" />
          )}
        </div>

        <p className="text-sm text-slate-400 mb-4 line-clamp-2">
          {level.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12">
              <svg className="w-12 h-12 transform -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  className="text-slate-700"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  strokeDasharray={125.6}
                  strokeDashoffset={125.6 - (125.6 * progressPercentage) / 100}
                  strokeLinecap="round"
                  className={
                    isCompleted
                      ? 'text-emerald-500 transition-all duration-500'
                      : 'text-blue-500 transition-all duration-500'
                  }
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-2.5 h-2.5 ${
                        s <= stars
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-500">
              <div>最佳时间</div>
              <div className="text-slate-300 font-medium">{formatTime(bestTime)}</div>
            </div>
          </div>

          <div className="text-xs text-slate-500">
            <div>教室尺寸</div>
            <div className="text-slate-300 font-medium">
              {(level as any).classroomSize?.width ?? 8}×{(level as any).classroomSize?.depth ?? 10}m
            </div>
          </div>
        </div>

        {isCompleted && (
          <div className="absolute top-0 right-0 w-20 h-20">
            <div className="absolute top-0 right-0 w-0 h-0 border-t-[80px] border-t-emerald-500/20 border-l-[80px] border-l-transparent" />
            <Trophy className="absolute top-2 right-2 w-4 h-4 text-emerald-400" />
          </div>
        )}
      </Card>

      {showLockTooltip && (
        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 px-3 py-2 bg-red-500/90 text-white text-sm rounded-lg whitespace-nowrap z-10">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4" />
            <span>此关卡尚未解锁，请先完成前一关</span>
          </div>
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-red-500/90" />
        </div>
      )}
    </div>
  );
};

export const LevelSelectPage: React.FC = () => {
  const navigate = useNavigate();
  const { userProgress, unlockedModelIds, setCurrentLevel, loadProgress } = useLevelStore();

  const displayLevels = useMemo<LevelType[]>(() => {
    const levels = LEVELS as LevelType[];
    return levels.slice(0, 5).map(l => ({
      ...l,
      classroomSize: l.classroomSize || { width: 8, depth: 10, height: 3.5 },
      constraints: l.constraints || {
        minFireExitWidth: 1.2,
        minInstrumentSpacing: 0.8,
        minDeskSpacing: 0.6,
        maxDeskCount: 15,
        maxInstrumentCount: 3,
        requireFireExitMarkers: true,
      },
    }));
  }, []);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const totalProgress = useMemo(() => {
    if (userProgress.length === 0) return 0;
    const completedCount = userProgress.filter((p) => p.completed).length;
    return (completedCount / Math.min(userProgress.length, 5)) * 100;
  }, [userProgress]);

  const unlockedHighPrecisionCount = useMemo(() => {
    const highPrecisionModels = MODELS.filter((m) => m.isHighPrecision);
    const unlockedHighPrecision = highPrecisionModels.filter((m) =>
      unlockedModelIds.includes(m.id)
    );
    return unlockedHighPrecision.length;
  }, [unlockedModelIds]);

  const totalHighPrecisionCount = useMemo(() => {
    return MODELS.filter((m) => m.isHighPrecision).length;
  }, []);

  const getProgressForLevel = (levelId: string) => {
    return userProgress.find((p) => p.levelId === levelId) || null;
  };

  const isLevelUnlocked = (levelIndex: number): boolean => {
    if (levelIndex === 0) return true;
    const prevProgress = getProgressForLevel(displayLevels[levelIndex - 1]?.id);
    return prevProgress?.completed || false;
  };

  const handleSelectLevel = (levelId: string) => {
    setCurrentLevel(levelId);
    navigate(`/level/${levelId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/20 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        <header className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                实训空间规划培训系统
              </h1>
              <p className="text-slate-400">
                选择关卡开始你的空间规划之旅
              </p>
            </div>

            <div className="flex items-center gap-6">
              <Card className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">总进度</div>
                  <div className="text-xl font-bold text-white">
                    {totalProgress.toFixed(0)}%
                  </div>
                </div>
                <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
                    style={{ width: `${totalProgress}%` }}
                  />
                </div>
              </Card>

              <Card className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <Box className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">高精度模型</div>
                  <div className="text-xl font-bold text-white">
                    {unlockedHighPrecisionCount} / {totalHighPrecisionCount}
                  </div>
                </div>
              </Card>
            </div>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />
        </header>

        <main>
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <span className="w-1 h-6 bg-emerald-500 rounded-full" />
            关卡列表
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayLevels.map((level, index) => {
              const progress = getProgressForLevel(level.id);
              const isUnlocked = isLevelUnlocked(index);
              const isCompleted = progress?.completed || false;
              const stars = progress?.stars || 0;
              const bestTime = progress?.bestTime || 0;

              return (
                <LevelCard
                  key={level.id}
                  level={level}
                  index={index}
                  isUnlocked={isUnlocked}
                  isCompleted={isCompleted}
                  stars={stars}
                  bestTime={bestTime}
                  onSelect={() => handleSelectLevel(level.id)}
                />
              );
            })}
          </div>
        </main>

        <footer className="mt-12 text-center">
          <div className="h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent mb-8" />
          <p className="text-slate-500 text-sm">
            完成关卡可解锁高精度模型和新关卡
          </p>
          <div className="flex items-center justify-center gap-4 mt-4">
            <Button variant="outline" size="sm">
              查看教程
            </Button>
            <Button variant="outline" size="sm">
              设置
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default LevelSelectPage;
