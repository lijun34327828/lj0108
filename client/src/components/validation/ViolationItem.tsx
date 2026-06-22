import React from 'react';
import {
  AlertTriangle,
  FireExtinguisher,
  Move3d,
  Hash,
  Box,
  Layers,
  Lightbulb,
  MapPin,
} from 'lucide-react';
import type { Violation, ViolationType } from '../../types/validation';
import { useValidationStore } from '../../store/useValidationStore';

interface ViolationItemProps {
  violation: Violation;
}

const VIOLATION_ICONS: Record<ViolationType, React.ReactNode> = {
  fire_exit: <FireExtinguisher className="w-4 h-4" />,
  spacing: <Move3d className="w-4 h-4" />,
  quantity: <Hash className="w-4 h-4" />,
  boundary: <Box className="w-4 h-4" />,
  overlap: <Layers className="w-4 h-4" />,
};

const VIOLATION_LABELS: Record<ViolationType, string> = {
  fire_exit: '消防违规',
  spacing: '间距违规',
  quantity: '数量违规',
  boundary: '边界违规',
  overlap: '重叠违规',
};

export const ViolationItem: React.FC<ViolationItemProps> = ({ violation }) => {
  const { highlightViolation } = useValidationStore();
  const isError = violation.severity === 'error';

  const handleClick = () => {
    highlightViolation(violation.id);
  };

  return (
    <div
      onClick={handleClick}
      className={`
        p-3 rounded-lg border cursor-pointer transition-all
        ${isError
          ? 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20 hover:border-red-400/50'
          : 'bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20 hover:border-amber-400/50'
        }
      `}
    >
      <div className="flex items-start gap-3">
        <div
          className={`
            flex-shrink-0 p-2 rounded-lg
            ${isError ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}
          `}
        >
          {VIOLATION_ICONS[violation.type] || <AlertTriangle className="w-4 h-4" />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`
                text-xs font-medium px-2 py-0.5 rounded
                ${isError ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}
              `}
            >
              {VIOLATION_LABELS[violation.type] || '违规'}
            </span>
            <span className="text-xs text-slate-500">
              {isError ? '错误' : '警告'}
            </span>
          </div>

          <p className="text-sm text-white mb-2">{violation.message}</p>

          <div className="flex items-start gap-2 text-xs text-slate-400">
            <Lightbulb className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-emerald-400" />
            <p className="flex-1">{violation.suggestion}</p>
          </div>

          <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
            <MapPin className="w-3 h-3" />
            <span>
              位置: ({violation.position.x.toFixed(1)}, {violation.position.z.toFixed(1)})
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
              className="ml-auto text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1"
            >
              <MapPin className="w-3 h-3" />
              定位
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
