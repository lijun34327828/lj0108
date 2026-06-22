/**
 * 模型类型定义
 */

/**
 * 模型类别
 * - desk: 课桌
 * - instrument: 仪器
 * - fire_exit: 消防出口
 * - other: 其他
 */
export type ModelCategory = 'desk' | 'instrument' | 'fire_exit' | 'other';

/**
 * 三维尺寸
 */
export interface Dimensions {
  /** 宽度 */
  width: number;
  /** 深度 */
  depth: number;
  /** 高度 */
  height: number;
}

/**
 * 材质属性
 */
export interface Material {
  /** 颜色 */
  color: string;
  /** 金属度 */
  metalness: number;
  /** 粗糙度 */
  roughness: number;
}

/**
 * 三维向量
 */
export interface Vector3 {
  /** X 轴坐标 */
  x: number;
  /** Y 轴坐标 */
  y: number;
  /** Z 轴坐标 */
  z: number;
}

/**
 * 模型接口
 */
export interface Model {
  /** 模型唯一标识 */
  id: string;
  /** 模型名称 */
  name: string;
  /** 模型类别 */
  category: ModelCategory;
  /** 是否高精度模型 */
  isHighPrecision: boolean;
  /** 模型尺寸 */
  dimensions: Dimensions;
  /** 几何体标识 */
  geometry: string;
  /** 材质属性 */
  material: Material;
  /** 缩略图 URL（可选） */
  thumbnailUrl?: string;
}

/**
 * 设备实例接口
 * 表示在场景中放置的具体设备
 */
export interface DeviceInstance {
  /** 实例唯一标识 */
  instanceId: string;
  /** 关联的模型 ID */
  modelId: string;
  /** 位置坐标 */
  position: Vector3;
  /** 旋转角度 */
  rotation: Vector3;
  /** 缩放比例 */
  scale: Vector3;
}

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

/**
 * 校验类型定义
 */

/**
 * 轴对齐包围盒（AABB）接口
 * 用于表示三维空间中的矩形区域
 */
export interface AABB {
  /** X 轴最小值 */
  minX: number;
  /** X 轴最大值 */
  maxX: number;
  /** Z 轴最小值 */
  minZ: number;
  /** Z 轴最大值 */
  maxZ: number;
  /** 高度 */
  height: number;
}

/**
 * 违规类型
 * - fire_exit: 消防出口违规
 * - spacing: 间距违规
 * - quantity: 数量违规
 * - boundary: 边界违规
 * - overlap: 重叠违规
 */
export type ViolationType = 'fire_exit' | 'spacing' | 'quantity' | 'boundary' | 'overlap';

/**
 * 违规严重程度
 * - warning: 警告
 * - error: 错误
 */
export type ViolationSeverity = 'warning' | 'error';

/**
 * 受影响区域
 */
export interface AffectedArea {
  /** X 轴最小值 */
  minX: number;
  /** X 轴最大值 */
  maxX: number;
  /** Z 轴最小值 */
  minZ: number;
  /** Z 轴最大值 */
  maxZ: number;
}

/**
 * 违规信息接口
 */
export interface Violation {
  /** 违规唯一标识 */
  id: string;
  /** 违规类型 */
  type: ViolationType;
  /** 违规严重程度 */
  severity: ViolationSeverity;
  /** 违规描述信息 */
  message: string;
  /** 修复建议 */
  suggestion: string;
  /** 违规位置 */
  position: Vector3;
  /** 受影响区域 */
  affectedArea: AffectedArea;
  /** 受影响的设备 ID 列表（可选） */
  affectedDeviceIds?: string[];
}

/**
 * 校验请求接口
 */
export interface ValidationRequest {
  /** 关卡 ID */
  levelId: string;
  /** 设备实例列表 */
  devices: DeviceInstance[];
  /** 教室尺寸 */
  classroomSize: ClassroomSize;
}

/**
 * 校验统计信息接口
 */
export interface ValidationStatistics {
  /** 设备总数 */
  totalDevices: number;
  /** 课桌数量 */
  deskCount: number;
  /** 仪器数量 */
  instrumentCount: number;
  /** 通过率（0-1） */
  passRate: number;
}

/**
 * 校验响应接口
 */
export interface ValidationResponse {
  /** 是否通过校验 */
  isValid: boolean;
  /** 违规信息列表 */
  violations: Violation[];
  /** 校验统计信息 */
  statistics: ValidationStatistics;
}
