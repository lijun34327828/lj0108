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
