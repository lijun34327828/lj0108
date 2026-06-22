/**
 * 几何计算工具函数
 * 提供AABB包围盒计算、碰撞检测、距离计算等功能
 */
import type { AABB } from '../types/validation';
import type { Vector3 } from '../types/model';
import type { ClassroomSize } from '../types/level';

/**
 * 根据设备位置和尺寸计算AABB包围盒
 * @param position 设备中心位置
 * @param width 设备宽度（X轴方向）
 * @param depth 设备深度（Z轴方向）
 * @param height 设备高度（Y轴方向）
 * @param rotationY 绕Y轴旋转角度（弧度，可选）
 * @returns AABB包围盒
 */
export const getDeviceAABB = (
  position: Vector3,
  width: number,
  depth: number,
  height: number,
  rotationY: number = 0
): AABB => {
  const cos = Math.abs(Math.cos(rotationY));
  const sin = Math.abs(Math.sin(rotationY));

  const halfWidth = (width * cos + depth * sin) / 2;
  const halfDepth = (width * sin + depth * cos) / 2;

  return {
    minX: position.x - halfWidth,
    maxX: position.x + halfWidth,
    minZ: position.z - halfDepth,
    maxZ: position.z + halfDepth,
    height: height,
  };
};

/**
 * 检测两个AABB是否重叠
 * @param a 第一个AABB
 * @param b 第二个AABB
 * @param spacing 最小间距（可选，默认0）
 * @returns 是否重叠
 */
export const checkOverlap = (a: AABB, b: AABB, spacing: number = 0): boolean => {
  const halfSpacing = spacing / 2;

  return (
    a.minX < b.maxX + halfSpacing &&
    a.maxX > b.minX - halfSpacing &&
    a.minZ < b.maxZ + halfSpacing &&
    a.maxZ > b.minZ - halfSpacing
  );
};

/**
 * 计算两个AABB之间的最小距离
 * 如果两个AABB重叠，则返回0
 * @param a 第一个AABB
 * @param b 第二个AABB
 * @returns 最小距离
 */
export const calculateMinDistance = (a: AABB, b: AABB): number => {
  if (checkOverlap(a, b)) {
    return 0;
  }

  const dx = Math.max(
    a.minX - b.maxX,
    b.minX - a.maxX,
    0
  );

  const dz = Math.max(
    a.minZ - b.maxZ,
    b.minZ - a.maxZ,
    0
  );

  return Math.sqrt(dx * dx + dz * dz);
};

/**
 * 检测AABB是否完全在教室内
 * @param aabb 设备AABB
 * @param classroomSize 教室尺寸
 * @param margin 边界余量（可选，默认0）
 * @returns 是否在教室内
 */
export const isInBoundary = (
  aabb: AABB,
  classroomSize: ClassroomSize,
  margin: number = 0
): boolean => {
  const halfWidth = classroomSize.width / 2;
  const halfDepth = classroomSize.depth / 2;

  return (
    aabb.minX >= -halfWidth + margin &&
    aabb.maxX <= halfWidth - margin &&
    aabb.minZ >= -halfDepth + margin &&
    aabb.maxZ <= halfDepth - margin
  );
};

/**
 * 将位置吸附到网格
 * 默认使用0.5m网格
 * @param position 原始位置
 * @param gridSize 网格大小（可选，默认0.5）
 * @returns 吸附后的位置
 */
export const snapToGrid = (position: Vector3, gridSize: number = 0.5): Vector3 => {
  return {
    x: Math.round(position.x / gridSize) * gridSize,
    y: position.y,
    z: Math.round(position.z / gridSize) * gridSize,
  };
};
