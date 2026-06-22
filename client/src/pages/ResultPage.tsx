import React, { useRef, useEffect, useMemo, useState } from 'react';
import {
  Trophy, Star, RotateCcw, ArrowRight, CheckCircle2, XCircle,
  Box, AlertTriangle, Award, Gift } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useLevelStore } from '../store/useLevelStore';
import { useValidationStore } from '../store/useValidationStore';
import { useSceneStore } from '../store/useSceneStore';
import { MODELS } from '../data/models';
import { LEVELS } from '../data/levels';
import type { ValidationResponse, Violation } from '../types/validation';
import type { Model } from '../types/model';
import type { Level as LevelType } from '../types/level';

interface ModelPreviewProps {
  model: Model;
  color: string;
}

const ModelPreview: React.FC<ModelPreviewProps> = ({ model, color }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.8;
      meshRef.current.rotation.x = Math.sin(Date.now() * 0.001) * 0.2;
    }
  });

  const hexColor = useMemo(() => {
    const colorMap: Record<string, string> = {
      '木色': '#8B7355',
      '灰色': '#808080',
      '银灰色': '#C0C0C0',
      '白色': '#FFFFFF',
      '红色': '#FF0000',
      '深灰色': '#404040',
      '黑色': '#1a1a1a',
    };
    return colorMap[color] || model.material.color;
  }, [color, model.material.color]);

  return (
    <mesh ref={meshRef} castShadow receiveShadow>
      <boxGeometry
        args={[
        model.dimensions.width * 0.8,
        model.dimensions.height * 0.8,
        model.dimensions.depth * 0.8,
      ]}
      />
      <meshStandardMaterial
        color={hexColor}
        metalness={0.3}
        roughness={0.4}
      />
    </mesh>
  );
};

interface ViolationItemProps {
  violation: Violation;
}

const ViolationItem: React.FC<ViolationItemProps> = ({ violation }) => {
  const severityConfig = {
    error: {
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      icon: <XCircle className="w-5 h-5 text-red-400" />,
      label: '错误',
      labelColor: 'text-red-400',
    },
    warning: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
      label: '警告',
      labelColor: 'text-amber-400',
    },
  };

  const config = severityConfig[violation.severity];

  return (
    <div className={`p-4 rounded-lg border ${config.bg} ${config.border}`}>
      <div className="flex items-start gap-3">
        {config.icon}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-medium ${config.labelColor}`}>{config.label}</span>
          </div>
          <p className="text-sm text-white mb-1">{violation.message}</p>
          <p className="text-xs text-slate-400">
            建议：{violation.suggestion}
          </p>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, color }) => (
  <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-lg ${color}`}>
        {icon}
      </div>
      <div>
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-xs text-slate-400">{label}</div>
      </div>
    </div>
  </div>
);

interface ResultPageProps {
  onRetry?: () => void;
  onNext?: () => void;
  onBack?: () => void;
  result?: ValidationResponse;
  levelId?: string;
  completionTime?: number;
}

export const ResultPage: React.FC<ResultPageProps> = ({
  onRetry,
  onNext,
  onBack,
  result: propResult,
  levelId: propLevelId,
  completionTime: propCompletionTime,
}) => {
  const navigate = useNavigate();
  const {
    lastValidationResult,
    violations,
  } = useValidationStore();

  const { currentLevelId, levels, unlockedModelIds, setCurrentLevel } = useLevelStore();
  const { clearScene } = useSceneStore();

  const [unlockedModels, setUnlockedModels] = useState<typeof MODELS>([]);
  const [showNewModels, setShowNewModels] = useState(false);

  const result = propResult || lastValidationResult;
  const levelId = propLevelId || currentLevelId;

  const currentLevel = useMemo(() => {
    if (!levelId) return undefined;
    return (
      levels.find((l) => l.id === levelId) as LevelType | undefined
    ) || LEVELS.find((l) => l.id === levelId) as LevelType | undefined;
  }, [levelId, levels]);

  const earnedStars = useMemo(() => {
    if (!result?.isValid) return 0;
    const passRate = result.statistics.passRate;
    if (passRate >= 0.95) return 3;
    if (passRate >= 0.8) return 2;
    return 1;
  }, [result]);

  const completionTime = useMemo(() => {
    if (propCompletionTime !== undefined) return propCompletionTime;
    const progress = currentLevelId
      ? useLevelStore.getState().userProgress.find((p) => p.levelId === currentLevelId)
      : null;
    return progress?.bestTime || 0;
  }, [propCompletionTime, currentLevelId]);

  useEffect(() => {
    if (currentLevel && result?.isValid) {
      const rewardIds = currentLevel.unlockRewardModelIds || [];
      const newlyUnlocked = MODELS.filter(
        (m) => rewardIds.includes(m.id) && m.isHighPrecision && !unlockedModelIds.includes(m.id)
      );
      setUnlockedModels(newlyUnlocked);

      if (newlyUnlocked.length > 0) {
        setShowNewModels(true);
      }
    }
  }, [currentLevel, result, unlockedModelIds]);

  const hasNextLevel = useMemo(() => {
    if (!currentLevel) return false;
    const currentIndex = LEVELS.findIndex((l) => l.id === currentLevel.id);
    return currentIndex >= 0 && currentIndex < LEVELS.length - 1;
  }, [currentLevel]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleRetry = () => {
    clearScene();
    if (currentLevel) {
      navigate(`/level/${currentLevel.id}`);
    }
    if (onRetry) {
      onRetry();
    }
  };

  const handleNext = () => {
    clearScene();
    if (hasNextLevel && currentLevel) {
      const currentIndex = LEVELS.findIndex((l) => l.id === currentLevel.id);
      if (currentIndex >= 0 && currentIndex < LEVELS.length - 1) {
        const nextLevelId = LEVELS[currentIndex + 1].id;
        setCurrentLevel(nextLevelId);
        navigate(`/level/${nextLevelId}`);
      }
    }
    if (onNext) {
      onNext();
    }
  };

  const handleBack = () => {
    clearScene();
    setCurrentLevel(null);
    navigate('/');
    if (onBack) {
      onBack();
    }
  };

  if (!result || !currentLevel) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Card className="text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">暂无结果</h2>
          <p className="text-slate-400 mb-4">请先完成关卡校验</p>
          <Button onClick={handleBack}>返回关卡选择</Button>
        </Card>
      </div>
    );
  }

  const isSuccess = result.isValid;
  const stats = result.statistics;

  const getTypedModel = (dataModel: typeof MODELS[0]): Model => ({
    id: dataModel.id,
    name: dataModel.name,
    category: dataModel.category === 'fire' ? 'fire_exit' : (dataModel.category as Model['category']),
    isHighPrecision: dataModel.isHighPrecision || false,
    dimensions: {
      width: dataModel.width,
      depth: dataModel.depth,
      height: dataModel.height,
    },
    geometry: 'box',
    material: {
      color: '#64748b',
      metalness: 0.1,
      roughness: 0.7,
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/20 via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <div className="mb-6">
            {isSuccess ? (
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-emerald-500/20 border-4 border-emerald-500/30 mx-auto mb-4">
              <Trophy className="w-12 h-12 text-emerald-400" />
              </div>
            ) : (
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-red-500/20 border-4 border-red-500/30 mx-auto mb-4">
                <XCircle className="w-12 h-12 text-red-400" />
              </div>
            )}
          </div>

          <h1 className="text-4xl font-bold text-white mb-2">
            {isSuccess ? '🎉 恭喜通关！' : '😔 挑战失败'}
          </h1>
          <p className="text-slate-400 text-lg">
            {isSuccess
              ? `你已成功完成「${currentLevel.name}」关卡`
              : `「${currentLevel.name}」关卡校验未通过，继续努力！`}
          </p>

          {isSuccess && (
            <div className="flex items-center justify-center gap-2 mt-4">
              {[1, 2, 3].map((star) => (
                <Star
                  key={star}
                  className={`w-8 h-8 transition-all duration-500 ${star <= earnedStars
                      ? 'text-amber-400 fill-amber-400 scale-110'
                      : 'text-slate-600'
                    }`}
                  style={{
                    transitionDelay: `${star * 150}ms`,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<Box className="w-5 h-5 text-blue-400" />}
            label="总设备数"
            value={stats.totalDevices}
            color="bg-blue-500/20"
          />
          <StatCard
            icon={<Box className="w-5 h-5 text-emerald-400" />}
            label="课桌数量"
            value={stats.deskCount}
            color="bg-emerald-500/20"
          />
          <StatCard
            icon={<Award className="w-5 h-5 text-amber-400" />}
            label="仪器数量"
            value={stats.instrumentCount}
            color="bg-amber-500/20"
          />
          <StatCard
            icon={<CheckCircle2 className="w-5 h-5 text-emerald-400" />}
            label="通过率"
            value={`${(stats.passRate * 100).toFixed(0)}%`}
            color="bg-emerald-500/20"
          />
        </div>

        {isSuccess && completionTime > 0 && (
          <Card className="mb-8 text-center">
            <div className="flex items-center justify-center gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-1">
                  {formatTime(completionTime)}
                </div>
                <div className="text-sm text-slate-400">完成时间</div>
              </div>
              <div className="h-12 w-px bg-slate-700" />
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-1">
                  {earnedStars}
                </div>
                <div className="text-sm text-slate-400">获得星星</div>
              </div>
              {showNewModels && unlockedModels.length > 0 && (
                <>
                  <div className="h-12 w-px bg-slate-700" />
                  <div className="text-center">
                    <div className="text-3xl font-bold text-amber-400 mb-1">
                      {unlockedModels.length}
                    </div>
                    <div className="text-sm text-slate-400">解锁模型</div>
                  </div>
                </>
              )}
            </div>
          </Card>
        )}

        {!isSuccess && violations.length > 0 && (
          <Card className="mb-8">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              发现 {violations.length} 项问题需要修复
            </h2>
            <div className="space-y-3">
              {violations.map((violation) => (
                <ViolationItem key={violation.id} violation={violation} />
              ))}
            </div>
          </Card>
        )}

        {showNewModels && unlockedModels.length > 0 && (
          <Card className="mb-8">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Gift className="w-5 h-5 text-amber-400" />
              解锁的高精度模型
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {unlockedModels.map((model) => {
                const typedModel = getTypedModel(model);
                return (
                  <div key={model.id} className="text-center">
                    <div className="h-40 bg-slate-800 rounded-xl border border-slate-700 overflow-hidden mb-3">
                      <Canvas camera={{ position: [2, 2, 2], fov: 45 }}>
                        <ambientLight intensity={0.5} />
                        <directionalLight position={[5, 5, 5]} intensity={1} />
                        <ModelPreview model={typedModel} color={model.color || '#64748b'} />
                        <OrbitControls enableZoom={false} enablePan={false} />
                      </Canvas>
                    </div>
                    <h3 className="text-sm font-medium text-white mb-1">
                      {model.name}
                    </h3>
                    <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 rounded">
                      高精度
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            variant="outline"
            size="lg"
            leftIcon={<RotateCcw className="w-5 h-5" />}
            onClick={handleRetry}
            className="w-full sm:w-auto"
          >
            重新挑战
          </Button>

          {isSuccess && hasNextLevel && (
            <Button
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="w-5 h-5" />}
              onClick={handleNext}
              className="w-full sm:w-auto"
            >
              下一关
            </Button>
          )}

          <Button
            variant="secondary"
            size="lg"
            onClick={handleBack}
            className="w-full sm:w-auto"
          >
            返回关卡列表
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
