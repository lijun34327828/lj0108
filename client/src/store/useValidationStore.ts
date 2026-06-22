/**
 * 校验状态管理
 * 使用 Zustand 管理校验过程、结果和违规高亮
 */
import { create } from 'zustand';
import type { ValidationResponse, Violation } from '../types/validation';

/**
 * 生成违规高亮的唯一ID
 */
const generateHighlightId = (): string => {
  return `highlight_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * 校验状态接口
 */
interface ValidationState {
  /** 是否正在校验中 */
  isValidating: boolean;
  /** 最后一次校验结果 */
  lastValidationResult: ValidationResponse | null;
  /** 当前违规列表 */
  violations: Violation[];
  /** 校验得分 */
  validationScore: number;
  /** 开始校验 */
  startValidation: () => void;
  /** 设置校验结果 */
  setValidationResult: (result: ValidationResponse) => void;
  /** 清除校验状态 */
  clearValidation: () => void;
  /** 清除违规列表 */
  clearViolations: () => void;
  /** 高亮显示指定违规 */
  highlightViolation: (violationId: string) => void;
}

/**
 * 校验状态管理 Store
 */
export const useValidationStore = create<ValidationState>((set, get) => ({
  isValidating: false,
  lastValidationResult: null,
  violations: [],
  validationScore: 0,

  /**
   * 开始校验
   * 设置校验状态为进行中，清除之前的高亮
   */
  startValidation: () => {
    set({
      isValidating: true,
    });
  },

  /**
   * 设置校验结果
   * @param result 校验响应结果
   */
  setValidationResult: (result) => {
    const passRate = result.statistics?.passRate || 0;
    const totalDevices = result.statistics?.totalDevices || 1;
    const violationCount = result.violations.length;
    const baseScore = passRate * 100;
    const violationPenalty = violationCount * 5;
    const deviceBonus = Math.min(totalDevices * 2, 30);
    const finalScore = Math.max(0, Math.min(100, baseScore - violationPenalty + deviceBonus));

    set({
      isValidating: false,
      lastValidationResult: result,
      violations: result.violations.map((v) => ({ ...v, id: v.id || generateHighlightId() })),
      validationScore: Math.round(finalScore),
    });
  },

  /**
   * 清除所有校验状态
   * 包括校验进行状态、校验结果和违规列表
   */
  clearValidation: () => {
    set({
      isValidating: false,
      lastValidationResult: null,
      violations: [],
      validationScore: 0,
    });
  },

  /**
   * 仅清除违规列表
   */
  clearViolations: () => {
    set({
      violations: [],
      validationScore: 0,
    });
  },

  /**
   * 高亮显示指定违规
   * 在3D场景中定位并高亮显示违规位置
   * @param violationId 违规ID
   */
  highlightViolation: (violationId) => {
    const state = get();
    const violation = state.violations.find((v) => v.id === violationId);

    if (violation) {
      console.log('高亮违规:', violation);
    }
  },
}));
