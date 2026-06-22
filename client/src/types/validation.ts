/**
 * 校验类型定义
 */

import type { DeviceInstance, Vector3 } from './model';
import type { ClassroomSize } from './level';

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
