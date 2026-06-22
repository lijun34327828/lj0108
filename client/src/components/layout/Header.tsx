import React from 'react';
import { ArrowLeft, RotateCcw, Send, Star, Clock } from 'lucide-react';
import { useLevelStore } from '../../store/useLevelStore';
import { useSceneStore } from '../../store/useSceneStore';
import { useValidationStore } from '../../store/useValidationStore';
import { LEVELS, DIFFICULTY_LABELS } from '../../data/levels';

export const Header: React.FC = () => {
  const { currentLevelId, userProgress } = useLevelStore();
  const { clearScene, devices } = useSceneStore();
  const { startValidation } = useValidationStore();

  const currentLevel = LEVELS.find((l) => l.id.toString() === currentLevelId || l.id === Number(currentLevelId));
  const progress = currentLevelId ? userProgress.find((p) => p.levelId === currentLevelId) : null;

  const handleBack = () => {
    if (confirm('确定要返回吗？当前进度将不会保存。')) {
      useLevelStore.getState().setCurrentLevel(null);
      clearScene();
    }
  };

  const handleReset = () => {
    if (confirm('确定要重置场景吗？所有已放置的设备将被清除。')) {
      clearScene();
    }
  };

  const handleSubmit = () => {
    if (devices.length === 0) {
      alert('请先放置至少一个设备！');
      return;
    }
    startValidation();
  };

  const placedCount = devices.length;
  const maxDevices = currentLevel
    ? currentLevel.constraints.maxDesks + currentLevel.constraints.maxInstruments + 10
    : 0;

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-slate-900 border-b border-slate-700 flex items-center justify-between px-6 z-50">
      <div className="flex items-center gap-4">
        <button
          onClick={handleBack}
          className="flex items-center gap-2 px-3 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        <div className="h-8 w-px bg-slate-700" />

        <div>
          <h1 className="text-lg font-semibold text-white">
            {currentLevel ? currentLevel.name : '实训空间规划培训系统'}
          </h1>
          {currentLevel && (
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="px-2 py-0.5 bg-slate-700 rounded">
                难度：{DIFFICULTY_LABELS[currentLevel.difficulty] || '未知'}
              </span>
              {currentLevel.timeLimit && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {Math.floor(currentLevel.timeLimit / 60)}分钟限时
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4">
          {progress && (
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((star) => (
                <Star
                  key={star}
                  className={`w-5 h-5 ${
                    star <= progress.stars
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-slate-600'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="text-sm text-slate-400">
            <span className="text-white font-medium">{placedCount}</span>
            <span> / {maxDevices} 设备</span>
          </div>

          {currentLevel && (
            <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.min((placedCount / maxDevices) * 100, 100)}%` }}
              />
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-slate-700" />

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重置</span>
          </button>

          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors font-medium"
          >
            <Send className="w-4 h-4" />
            <span>提交校验</span>
          </button>
        </div>
      </div>
    </header>
  );
};
