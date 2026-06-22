import React from 'react';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import type { ConstraintItem as ConstraintItemType } from '../../data/constraints';

interface ConstraintItemProps {
  constraint: ConstraintItemType;
  currentValue: number;
  status?: 'pass' | 'fail' | 'warning';
}

export const ConstraintItem: React.FC<ConstraintItemProps> = ({
  constraint,
  currentValue,
  status,
}) => {
  const isPass = status === 'pass';
  const isFail = status === 'fail';
  const isWarning = status === 'warning';

  const getStatusIcon = () => {
    if (isPass) {
      return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
    }
    if (isFail) {
      return <XCircle className="w-5 h-5 text-red-400" />;
    }
    if (isWarning) {
      return <AlertCircle className="w-5 h-5 text-amber-400" />;
    }
    return <AlertCircle className="w-5 h-5 text-slate-500" />;
  };

  const getStatusBg = () => {
    if (isPass) return 'bg-emerald-500/10 border-emerald-500/30';
    if (isFail) return 'bg-red-500/10 border-red-500/30';
    if (isWarning) return 'bg-amber-500/10 border-amber-500/30';
    return 'bg-slate-700/50 border-slate-600';
  };

  const progress = Math.min(
    ((currentValue - constraint.min) / (constraint.max - constraint.min)) * 100,
    100
  );

  const getProgressColor = () => {
    if (isPass) return 'bg-emerald-500';
    if (isFail) return 'bg-red-500';
    if (isWarning) return 'bg-amber-500';
    return 'bg-slate-500';
  };

  return (
    <div className={`p-3 rounded-lg border ${getStatusBg()} transition-colors`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-sm font-medium text-white truncate">{constraint.label}</h4>
          </div>
          <p className="text-xs text-slate-400 line-clamp-2">{constraint.description}</p>
        </div>
        {getStatusIcon()}
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-slate-400">
            阈值: {constraint.min} - {constraint.max} {constraint.unit}
          </span>
          <span className={`font-medium ${isPass ? 'text-emerald-400' : isFail ? 'text-red-400' : 'text-amber-400'}`}>
            当前: {currentValue.toFixed(1)} {constraint.unit}
          </span>
        </div>
        <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full ${getProgressColor()} transition-all duration-300`}
            style={{ width: `${Math.max(0, progress)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-500 mt-1">
          <span>{constraint.min}</span>
          <span>{constraint.value}</span>
          <span>{constraint.max}</span>
        </div>
      </div>
    </div>
  );
};
