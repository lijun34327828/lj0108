/**
 * 前端快速校验工具
 * 提供设备数量、边界、重叠、间距等快速校验功能
 */
import type { DeviceInstance } from '../types/model';
import type { ClassroomSize, Constraints } from '../types/level';
import type { Violation, ViolationType } from '../types/validation';
import { getDeviceAABB, checkOverlap, isInBoundary, calculateMinDistance } from './geometry';
import { MODELS } from '../data/models';

/**
 * 生成违规ID
 */
const generateViolationId = (): string => {
  return `violation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * 获取模型尺寸
 * @param modelId 模型ID
 * @returns 模型尺寸
 */
const getModelDimensions = (modelId: string) => {
  const model = MODELS.find((m) => m.id === modelId);
  return model
    ? { width: model.width, depth: model.depth, height: model.height }
    : { width: 1, depth: 1, height: 1 };
};

/**
 * 校验设备数量限制
 * @param devices 设备实例列表
 * @param constraints 约束条件
 * @returns 违规列表
 */
export const validateQuantity = (
  devices: DeviceInstance[],
  constraints: Constraints
): Violation[] => {
  const violations: Violation[] = [];

  const deskCount = devices.filter((d) => {
    const model = MODELS.find((m) => m.id === d.modelId);
    return model?.category === 'desk';
  }).length;

  const instrumentCount = devices.filter((d) => {
    const model = MODELS.find((m) => m.id === d.modelId);
    return model?.category === 'instrument';
  }).length;

  if (deskCount > constraints.maxDeskCount) {
    violations.push({
      id: generateViolationId(),
      type: 'quantity' as ViolationType,
      severity: 'error',
      message: `课桌数量超出限制：当前 ${deskCount} 个，最多允许 ${constraints.maxDeskCount} 个`,
      suggestion: `请移除 ${deskCount - constraints.maxDeskCount} 个课桌`,
      position: { x: 0, y: 0, z: 0 },
      affectedArea: { minX: -4, maxX: 4, minZ: -5, maxZ: 5 },
    });
  }

  if (instrumentCount > constraints.maxInstrumentCount) {
    violations.push({
      id: generateViolationId(),
      type: 'quantity' as ViolationType,
      severity: 'error',
      message: `仪器数量超出限制：当前 ${instrumentCount} 台，最多允许 ${constraints.maxInstrumentCount} 台`,
      suggestion: `请移除 ${instrumentCount - constraints.maxInstrumentCount} 台仪器`,
      position: { x: 0, y: 0, z: 0 },
      affectedArea: { minX: -4, maxX: 4, minZ: -5, maxZ: 5 },
    });
  }

  return violations;
};

/**
 * 校验设备是否超出边界
 * @param devices 设备实例列表
 * @param classroomSize 教室尺寸
 * @param margin 边界余量（可选，默认0.5米）
 * @returns 违规列表
 */
export const validateBoundaries = (
  devices: DeviceInstance[],
  classroomSize: ClassroomSize,
  margin: number = 0.5
): Violation[] => {
  const violations: Violation[] = [];

  for (const device of devices) {
    const dimensions = getModelDimensions(device.modelId);
    const aabb = getDeviceAABB(
      device.position,
      dimensions.width,
      dimensions.depth,
      dimensions.height,
      device.rotation.y
    );

    if (!isInBoundary(aabb, classroomSize, margin)) {
      const model = MODELS.find((m) => m.id === device.modelId);
      violations.push({
        id: generateViolationId(),
        type: 'boundary' as ViolationType,
        severity: 'error',
        message: `${model?.name || '设备'} 超出教室边界`,
        suggestion: '请将设备移动到教室范围内，并保持与墙壁至少0.5米的距离',
        position: { ...device.position },
        affectedArea: {
          minX: aabb.minX,
          maxX: aabb.maxX,
          minZ: aabb.minZ,
          maxZ: aabb.maxZ,
        },
        affectedDeviceIds: [device.instanceId],
      });
    }
  }

  return violations;
};

/**
 * 校验设备是否重叠
 * @param devices 设备实例列表
 * @param spacing 最小间距（可选，默认0.1米）
 * @returns 违规列表
 */
export const validateOverlaps = (
  devices: DeviceInstance[],
  spacing: number = 0.1
): Violation[] => {
  const violations: Violation[] = [];
  const checkedPairs = new Set<string>();

  for (let i = 0; i < devices.length; i++) {
    for (let j = i + 1; j < devices.length; j++) {
      const pairKey = `${devices[i].instanceId}-${devices[j].instanceId}`;
      if (checkedPairs.has(pairKey)) continue;
      checkedPairs.add(pairKey);

      const d1 = devices[i];
      const d2 = devices[j];

      const dim1 = getModelDimensions(d1.modelId);
      const dim2 = getModelDimensions(d2.modelId);

      const aabb1 = getDeviceAABB(
        d1.position,
        dim1.width,
        dim1.depth,
        dim1.height,
        d1.rotation.y
      );

      const aabb2 = getDeviceAABB(
        d2.position,
        dim2.width,
        dim2.depth,
        dim2.height,
        d2.rotation.y
      );

      if (checkOverlap(aabb1, aabb2, spacing)) {
        const model1 = MODELS.find((m) => m.id === d1.modelId);
        const model2 = MODELS.find((m) => m.id === d2.modelId);

        violations.push({
          id: generateViolationId(),
          type: 'overlap' as ViolationType,
          severity: 'error',
          message: `${model1?.name || '设备'} 与 ${model2?.name || '设备'} 发生重叠`,
          suggestion: '请将两个设备分开，保持至少0.1米的间距',
          position: {
            x: (d1.position.x + d2.position.x) / 2,
            y: 0,
            z: (d1.position.z + d2.position.z) / 2,
          },
          affectedArea: {
            minX: Math.min(aabb1.minX, aabb2.minX),
            maxX: Math.max(aabb1.maxX, aabb2.maxX),
            minZ: Math.min(aabb1.minZ, aabb2.minZ),
            maxZ: Math.max(aabb1.maxZ, aabb2.maxZ),
          },
          affectedDeviceIds: [d1.instanceId, d2.instanceId],
        });
      }
    }
  }

  return violations;
};

/**
 * 校验设备间距（简化版）
 * @param devices 设备实例列表
 * @param constraints 约束条件
 * @returns 违规列表
 */
export const validateSpacing = (
  devices: DeviceInstance[],
  constraints: Constraints
): Violation[] => {
  const violations: Violation[] = [];
  const checkedPairs = new Set<string>();

  for (let i = 0; i < devices.length; i++) {
    for (let j = i + 1; j < devices.length; j++) {
      const pairKey = `${devices[i].instanceId}-${devices[j].instanceId}`;
      if (checkedPairs.has(pairKey)) continue;
      checkedPairs.add(pairKey);

      const d1 = devices[i];
      const d2 = devices[j];

      const model1 = MODELS.find((m) => m.id === d1.modelId);
      const model2 = MODELS.find((m) => m.id === d2.modelId);

      if (!model1 || !model2) continue;

      const dim1 = getModelDimensions(d1.modelId);
      const dim2 = getModelDimensions(d2.modelId);

      const aabb1 = getDeviceAABB(
        d1.position,
        dim1.width,
        dim1.depth,
        dim1.height,
        d1.rotation.y
      );

      const aabb2 = getDeviceAABB(
        d2.position,
        dim2.width,
        dim2.depth,
        dim2.height,
        d2.rotation.y
      );

      const distance = calculateMinDistance(aabb1, aabb2);

      let requiredSpacing = 0;
      let spacingType = '';

      if (model1.category === 'desk' && model2.category === 'desk') {
        requiredSpacing = constraints.minDeskSpacing;
        spacingType = '课桌';
      } else if (model1.category === 'instrument' && model2.category === 'instrument') {
        requiredSpacing = constraints.minInstrumentSpacing;
        spacingType = '仪器';
      }

      if (requiredSpacing > 0 && distance < requiredSpacing) {
        violations.push({
          id: generateViolationId(),
          type: 'spacing' as ViolationType,
          severity: 'warning',
          message: `${spacingType}间距不足：当前 ${distance.toFixed(2)} 米，要求至少 ${requiredSpacing} 米`,
          suggestion: `请将两个${spacingType}分开，保持至少 ${requiredSpacing} 米的间距`,
          position: {
            x: (d1.position.x + d2.position.x) / 2,
            y: 0,
            z: (d1.position.z + d2.position.z) / 2,
          },
          affectedArea: {
            minX: Math.min(aabb1.minX, aabb2.minX),
            maxX: Math.max(aabb1.maxX, aabb2.maxX),
            minZ: Math.min(aabb1.minZ, aabb2.minZ),
            maxZ: Math.max(aabb1.maxZ, aabb2.maxZ),
          },
          affectedDeviceIds: [d1.instanceId, d2.instanceId],
        });
      }
    }
  }

  return violations;
};
