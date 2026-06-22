import React, { useEffect, useCallback, useState, useMemo } from 'react';
import { ArrowLeft, RotateCcw, Send, Clock, AlertTriangle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { ThreeScene } from '../components/scene3d/ThreeScene';
import { ModelLibrary } from '../components/model-library/ModelLibrary';
import { ValidationPanel } from '../components/validation/ValidationPanel';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useLevelStore } from '../store/useLevelStore';
import { useSceneStore } from '../store/useSceneStore';
import { useValidationStore } from '../store/useValidationStore';
import { useValidation } from '../hooks/useValidation';
import { LEVELS, DIFFICULTY_LABELS } from '../data/levels';
import type { Level as DataLevel } from '../types/level';
import type { ValidationRequest } from '../types/validation';

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const ScenePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentLevelId, levels, setCurrentLevel } = useLevelStore();

  useEffect(() => {
    if (id && (!currentLevelId || currentLevelId !== id)) {
      const allLevels = levels.length > 0 ? levels : (LEVELS as unknown as DataLevel[]);
      const levelExists = allLevels.find((l) => l.id === id);
      if (levelExists) {
        setCurrentLevel(id);
      }
    }
  }, [id, currentLevelId, levels, setCurrentLevel]);
  const { devices, clearScene, setClassroomSize } = useSceneStore();
  const { isValidating, lastValidationResult } = useValidationStore();
  const { validate, validatePreview, loading, error } = useValidation({
    debounceMs: 500,
    autoValidate: true,
  });

  const [elapsedTime, setElapsedTime] = useState(0);
  const [showConfirmDialog, setShowConfirmDialog] = useState<string | null>(null);

  const currentLevel = useMemo(() => {
    const targetId = currentLevelId || id;
    const allLevels = levels.length > 0 ? levels : (LEVELS as unknown as DataLevel[]);
    const level = allLevels.find((l) => l.id === targetId);
    return level as DataLevel | undefined;
  }, [levels, currentLevelId, id]);

  useEffect(() => {
    if (currentLevel) {
      setClassroomSize({
        width: currentLevel.classroomSize.width,
        depth: currentLevel.classroomSize.depth,
        height: currentLevel.classroomSize.height,
      });
    }
  }, [currentLevel, setClassroomSize]);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (devices.length > 0 && currentLevel) {
      validatePreview(devices, {
        width: currentLevel.classroomSize.width,
        depth: currentLevel.classroomSize.depth,
        height: currentLevel.classroomSize.height,
      });
    }
  }, [devices, currentLevel, validatePreview]);

  const handleBack = useCallback(() => {
    if (devices.length > 0) {
      setShowConfirmDialog('back');
    } else {
      setCurrentLevel(null);
      clearScene();
      navigate('/');
    }
  }, [devices.length, setCurrentLevel, clearScene, navigate]);

  const handleReset = useCallback(() => {
    setShowConfirmDialog('reset');
  }, []);

  const handleConfirm = () => {
    if (showConfirmDialog === 'back') {
      setCurrentLevel(null);
      clearScene();
      navigate('/');
    } else if (showConfirmDialog === 'reset') {
      clearScene();
      setElapsedTime(0);
    }
    setShowConfirmDialog(null);
  };

  const handleCancel = () => {
    setShowConfirmDialog(null);
  };

  const handleSubmit = useCallback(async () => {
    if (devices.length === 0) {
      alert('请先放置至少一个设备！');
      return;
    }

    if (!currentLevel) {
      alert('未找到当前关卡信息！');
      return;
    }

    const request: ValidationRequest = {
      levelId: currentLevel.id,
      devices,
      classroomSize: {
        width: currentLevel.classroomSize.width,
        depth: currentLevel.classroomSize.depth,
        height: currentLevel.classroomSize.height,
      },
    };

    const result = await validate(request);

    if (result && result.isValid) {
      const stars = result.statistics.passRate >= 0.95 ? 3 : result.statistics.passRate >= 0.8 ? 2 : 1;
      useLevelStore.getState().completeLevel(currentLevel.id, stars, elapsedTime);
      navigate(`/level/${currentLevel.id}/result`);
    }
  }, [devices, currentLevel, validate, elapsedTime, navigate]);

  const placedCount = devices.length;
  const maxDevices = currentLevel
    ? currentLevel.constraints.maxDeskCount + currentLevel.constraints.maxInstrumentCount + 10
    : 0;

  if (!currentLevel) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Card className="text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">未找到关卡</h2>
          <p className="text-slate-400 mb-4">请从关卡选择页面重新选择</p>
          <Button onClick={() => { setCurrentLevel(null); navigate('/'); }}>返回关卡选择</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <header className="h-16 bg-slate-900/95 backdrop-blur border-b border-slate-700 flex items-center justify-between px-6 z-50 flex-shrink-0">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={handleBack}
          >
            返回
          </Button>

          <div className="h-8 w-px bg-slate-700" />

          <div>
            <h1 className="text-lg font-semibold text-white">{currentLevel.name}</h1>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="px-2 py-0.5 bg-slate-700 rounded">
                难度：{DIFFICULTY_LABELS[currentLevel.difficulty] || '未知'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-400 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span className="text-white font-mono font-medium">
                {formatTime(elapsedTime)}
              </span>
            </div>

            <div className="text-sm text-slate-400">
              <span className="text-white font-medium">{placedCount}</span>
              <span> / {maxDevices} 设备</span>
            </div>

            <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.min((placedCount / maxDevices) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="h-8 w-px bg-slate-700" />

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RotateCcw className="w-4 h-4" />}
              onClick={handleReset}
            >
              重置
            </Button>

            <Button
              variant="primary"
              size="sm"
              leftIcon={<Send className="w-4 h-4" />}
              onClick={handleSubmit}
              loading={isValidating || loading}
              disabled={devices.length === 0}
            >
              提交校验
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="flex-shrink-0 border-r border-slate-700 overflow-y-auto w-72">
          <ModelLibrary />
        </aside>

        <main className="flex-1 relative">
          <ThreeScene className="w-full h-full" />

          {error && (
            <div className="absolute bottom-4 left-4 right-4 mx-auto max-w-md">
              <Card className="bg-red-500/10 border-red-500/30">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-red-400 font-medium">校验出错</p>
                    <p className="text-xs text-slate-400">{error}</p>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {lastValidationResult?.isValid && (
            <div className="absolute bottom-4 left-4 right-4 mx-auto max-w-md">
              <Card className="bg-emerald-500/10 border-emerald-500/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                      <span className="text-emerald-400 text-xl">✓</span>
                    </div>
                    <div>
                      <p className="text-sm text-emerald-400 font-medium">校验通过！</p>
                      <p className="text-xs text-slate-400">
                        完成时间：{formatTime(elapsedTime)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleReset}>
                      重新挑战
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => navigate(`/level/${currentLevel.id}/result`)}>
                      查看结果
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </main>

        <aside className="flex-shrink-0 border-l border-slate-700 overflow-y-auto w-80">
          <ValidationPanel />
        </aside>
      </div>

      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-white mb-2">
              {showConfirmDialog === 'back' ? '确认返回' : '确认重置'}
            </h3>
            <p className="text-slate-400 mb-6">
              {showConfirmDialog === 'back'
                ? '确定要返回吗？当前进度将不会保存。'
                : '确定要重置场景吗？所有已放置的设备将被清除。'}
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={handleCancel}>
                取消
              </Button>
              <Button variant="danger" onClick={handleConfirm}>
                确认
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ScenePage;
