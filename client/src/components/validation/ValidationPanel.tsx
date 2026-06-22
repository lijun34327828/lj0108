import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Send,
  ChevronDown,
  ChevronUp,
  Scale,
} from 'lucide-react';
import { Sidebar } from '../layout/Sidebar';
import { ConstraintItem } from './ConstraintItem';
import { ViolationItem } from './ViolationItem';
import { useLevelStore } from '../../store/useLevelStore';
import { useSceneStore } from '../../store/useSceneStore';
import { useValidationStore } from '../../store/useValidationStore';
import { DEFAULT_CONSTRAINTS, CONSTRAINT_CATEGORIES } from '../../data/constraints';
import type { Level as DataLevel } from '../../data/levels';

type TabType = 'constraints' | 'violations';

export const ValidationPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('violations');
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['spacing', 'quantity']);
  const { currentLevelId, levels } = useLevelStore();
  const { devices } = useSceneStore();
  const { isValidating, violations, lastValidationResult, startValidation, setValidationResult } = useValidationStore();

  const currentLevel = useMemo(() => {
    return levels.find((l) => l.id.toString() === currentLevelId);
  }, [levels, currentLevelId]);

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleValidate = async () => {
    if (devices.length === 0) {
      alert('请先放置至少一个设备！');
      return;
    }

    startValidation();

    try {
      const levelData = currentLevel as unknown as DataLevel | undefined;
      const classroomW = levelData?.classroomSize?.width ?? 8;
      const classroomD = levelData?.classroomSize?.depth ?? 10;
      const response = await fetch('/api/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          levelId: currentLevelId,
          devices,
          classroomSize: currentLevel
            ? { width: classroomW, depth: classroomD, height: 3 }
            : { width: 8, depth: 10, height: 3 },
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setValidationResult(result);
      }
    } catch (error) {
      console.error('校验失败:', error);
      const mockViolations = devices.length > 5
        ? [
            {
              id: 'v1',
              type: 'spacing' as const,
              severity: 'warning' as const,
              message: '部分课桌间距不足，可能影响通行',
              suggestion: '建议调整课桌位置，保持至少0.6米的间距',
              position: { x: 2, y: 0, z: 3 },
              affectedArea: { minX: 1, maxX: 3, minZ: 2, maxZ: 4 },
            },
            {
              id: 'v2',
              type: 'fire_exit' as const,
              severity: 'error' as const,
              message: '消防出口通道被阻挡',
              suggestion: '请立即移除阻挡消防出口的设备，保持通道畅通',
              position: { x: 5, y: 0, z: 8 },
              affectedArea: { minX: 4, maxX: 6, minZ: 7, maxZ: 9 },
            },
          ]
        : [];

      setValidationResult({
        isValid: mockViolations.length === 0,
        violations: mockViolations,
        statistics: {
          totalDevices: devices.length,
          deskCount: devices.filter((d) => d.modelId.startsWith('desk_')).length,
          instrumentCount: devices.filter((d) => d.modelId.startsWith('instrument_')).length,
          passRate: mockViolations.length === 0 ? 1 : 0.75,
        },
      });
    }
  };

  const errorCount = violations.filter((v) => v.severity === 'error').length;
  const warningCount = violations.filter((v) => v.severity === 'warning').length;

  const getCurrentValue = (key: string): number => {
    if (!currentLevel) return 0;
    const levelData = currentLevel as unknown as DataLevel | undefined;
    const constraints = levelData?.constraints;

    switch (key) {
      case 'aisleWidth':
        return (constraints as unknown as { minFireExitWidth: number })?.minFireExitWidth ?? 1.2;
      case 'deskSpacing':
        return (constraints as unknown as { minDeskSpacing: number })?.minDeskSpacing ?? 0.6;
      case 'instrumentSpacing':
        return (constraints as unknown as { minInstrumentSpacing: number })?.minInstrumentSpacing ?? 0.8;
      case 'wallClearance':
        return 0.5;
      case 'maxDesks':
        return devices.filter((d) => d.modelId.startsWith('desk_')).length;
      case 'maxInstruments':
        return devices.filter((d) => d.modelId.startsWith('instrument_')).length;
      case 'maxCabinets':
        return devices.filter((d) => d.modelId.startsWith('other_cabinet')).length;
      default:
        return 0;
    }
  };

  const getConstraintStatus = (key: string, currentValue: number): 'pass' | 'fail' | 'warning' | undefined => {
    if (!lastValidationResult) return undefined;

    const constraint = DEFAULT_CONSTRAINTS[key as keyof typeof DEFAULT_CONSTRAINTS];
    if (!constraint) return undefined;

    if (key.startsWith('max')) {
      if (currentValue > constraint.max) return 'fail';
      if (currentValue === constraint.max) return 'warning';
      return 'pass';
    } else {
      if (currentValue < constraint.min) return 'fail';
      if (currentValue > constraint.max) return 'fail';
      if (currentValue === constraint.min || currentValue === constraint.max) return 'warning';
      return 'pass';
    }
  };

  return (
    <Sidebar width={320} position="right">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className={`p-2 rounded-lg ${
            lastValidationResult?.isValid
              ? 'bg-emerald-500/20'
              : violations.length > 0
              ? 'bg-red-500/20'
              : 'bg-slate-700'
          }`}>
            {lastValidationResult?.isValid ? (
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            ) : violations.length > 0 ? (
              <ShieldAlert className="w-5 h-5 text-red-400" />
            ) : (
              <Scale className="w-5 h-5 text-slate-400" />
            )}
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">校验面板</h2>
            <p className="text-xs text-slate-400">
              {lastValidationResult
                ? lastValidationResult.isValid
                  ? '布局合规'
                  : `发现 ${violations.length} 项问题`
                : '尚未提交校验'}
            </p>
          </div>
        </div>

        {lastValidationResult && (
          <div className={`p-3 rounded-lg mb-4 ${
            lastValidationResult.isValid
              ? 'bg-emerald-500/10 border border-emerald-500/30'
              : 'bg-red-500/10 border border-red-500/30'
          }`}>
            <div className="flex items-center gap-2">
              {lastValidationResult.isValid ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-400" />
              )}
              <span className={`font-medium ${
                lastValidationResult.isValid ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {lastValidationResult.isValid ? '校验通过' : '校验未通过'}
              </span>
            </div>
            {!lastValidationResult.isValid && (
              <div className="flex gap-4 mt-2 text-xs">
                <span className="text-red-400">{errorCount} 项错误</span>
                <span className="text-amber-400">{warningCount} 项警告</span>
              </div>
            )}
            <div className="mt-2 text-xs text-slate-400">
              通过率: {(lastValidationResult.statistics.passRate * 100).toFixed(0)}%
            </div>
          </div>
        )}

        <button
          onClick={handleValidate}
          disabled={isValidating || devices.length === 0}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium mb-4"
        >
          {isValidating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              校验中...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              提交校验
            </>
          )}
        </button>

        <div className="flex border-b border-slate-700 mb-3">
          <button
            onClick={() => setActiveTab('violations')}
            className={`flex-1 py-2 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'violations'
                ? 'text-emerald-400 border-emerald-400'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            违规项
            {violations.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 text-xs bg-red-500/20 text-red-400 rounded">
                {violations.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('constraints')}
            className={`flex-1 py-2 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'constraints'
                ? 'text-emerald-400 border-emerald-400'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            约束项
          </button>
        </div>
      </div>

      <div className="px-4 pb-4">
        {activeTab === 'violations' ? (
          violations.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              {lastValidationResult ? (
                <>
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-emerald-400 opacity-50" />
                  <p className="text-sm">暂无违规项</p>
                  <p className="text-xs mt-1">布局符合所有约束条件</p>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">尚未提交校验</p>
                  <p className="text-xs mt-1">点击上方按钮开始校验</p>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {violations.map((violation) => (
                <ViolationItem key={violation.id} violation={violation} />
              ))}
            </div>
          )
        ) : (
          <div className="space-y-4">
            {Object.entries(CONSTRAINT_CATEGORIES).map(([categoryKey, category]) => {
              const isExpanded = expandedCategories.includes(categoryKey);
              return (
                <div key={categoryKey}>
                  <button
                    onClick={() => toggleCategory(categoryKey)}
                    className="w-full flex items-center justify-between py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
                  >
                    <span>{category.name}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                  {isExpanded && (
                    <div className="space-y-3 mt-2">
                      {category.items.map((itemKey) => {
                        const constraint = DEFAULT_CONSTRAINTS[itemKey as keyof typeof DEFAULT_CONSTRAINTS];
                        const currentValue = getCurrentValue(itemKey);
                        const status = getConstraintStatus(itemKey, currentValue);
                        return (
                          <ConstraintItem
                            key={itemKey}
                            constraint={constraint}
                            currentValue={currentValue}
                            status={status}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Sidebar>
  );
};
