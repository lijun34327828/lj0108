/**
 * 关卡类型定义
 */

/**
 * 约束条件接口
 * 定义关卡中教室布置的各项规则限制
 */
export interface Constraints {
  /** 消防出口最小宽度（单位：米） */
  minFireExitWidth: number;
  /** 仪器之间最小间距（单位：米） */
  minInstrumentSpacing: number;
  /** 课桌之间最小间距（单位：米） */
  minDeskSpacing: number;
  /** 课桌最大数量 */
  maxDeskCount: number;
  /** 仪器最大数量 */
  maxInstrumentCount: number;
  /** 是否需要消防出口标识 */
  requireFireExitMarkers: boolean;
}

/**
 * 教室尺寸
 */
export interface ClassroomSize {
  /** 宽度（X 轴方向） */
  width: number;
  /** 深度（Z 轴方向） */
  depth: number;
  /** 高度（Y 轴方向） */
  height: number;
}

/**
 * 必需模型配置
 * 定义关卡中必须放置的模型及其数量范围
 */
export interface RequiredModel {
  /** 模型 ID */
  modelId: string;
  /** 最小数量 */
  minCount: number;
  /** 最大数量 */
  maxCount: number;
}

/**
 * 关卡接口
 */
export interface Level {
  /** 关卡唯一标识 */
  id: string;
  /** 关卡名称 */
  name: string;
  /** 关卡描述 */
  description: string;
  /** 难度等级（1-5） */
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** 教室尺寸 */
  classroomSize: ClassroomSize;
  /** 约束条件 */
  constraints: Constraints;
  /** 可用模型 ID 列表 */
  availableModelIds: string[];
  /** 必需模型配置列表 */
  requiredModels: RequiredModel[];
  /** 解锁奖励模型 ID 列表 */
  unlockRewardModelIds: string[];
}

/**
 * 用户进度接口
 * 记录用户在某个关卡的完成情况
 */
export interface UserProgress {
  /** 关卡 ID */
  levelId: string;
  /** 是否已完成 */
  completed: boolean;
  /** 获得的星星数量（0-3） */
  stars: number;
  /** 最佳完成时间（单位：秒） */
  bestTime: number;
  /** 解锁时间戳 */
  unlockedAt: number;
}
