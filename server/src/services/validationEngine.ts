import type {
  AABB,
  Violation,
  ValidationRequest,
  ValidationResponse,
  DeviceInstance,
  Constraints,
  Vector3,
  AffectedArea,
  ValidationStatistics
} from '../types';
import { getModelById } from '../data/models';

/**
 * 网格分辨率（米），用于消防通道通断性分析
 */
const GRID_RESOLUTION = 0.1;

/**
 * 计算设备实例的轴对齐包围盒（AABB）
 * 考虑设备的位置、旋转（仅Y轴）和缩放
 * @param device 设备实例
 * @param modelDimensions 模型尺寸
 * @returns 轴对齐包围盒
 */
export function calculateAABB(
  device: DeviceInstance,
  modelDimensions: { width: number; depth: number; height: number }
): AABB {
  const { position, rotation, scale } = device;
  const { width, depth, height } = modelDimensions;

  const scaledWidth = width * scale.x;
  const scaledDepth = depth * scale.z;
  const scaledHeight = height * scale.y;

  const angle = rotation.y * Math.PI / 180;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));

  const halfWidth = (scaledWidth * cos + scaledDepth * sin) / 2;
  const halfDepth = (scaledWidth * sin + scaledDepth * cos) / 2;

  return {
    minX: position.x - halfWidth,
    maxX: position.x + halfWidth,
    minZ: position.z - halfDepth,
    maxZ: position.z + halfDepth,
    height: scaledHeight
  };
}

/**
 * 检查两个 AABB 是否重叠
 * @param a 第一个 AABB
 * @param b 第二个 AABB
 * @returns 是否重叠
 */
function checkAABBOverlap(a: AABB, b: AABB): boolean {
  return (
    a.minX < b.maxX &&
    a.maxX > b.minX &&
    a.minZ < b.maxZ &&
    a.maxZ > b.minZ
  );
}

/**
 * 计算两个 AABB 之间的最小距离
 * @param a 第一个 AABB
 * @param b 第二个 AABB
 * @returns 最小距离
 */
function calculateAABBDistance(a: AABB, b: AABB): number {
  const dx = Math.max(0, Math.max(a.minX - b.maxX, b.minX - a.maxX));
  const dz = Math.max(0, Math.max(a.minZ - b.maxZ, b.minZ - a.maxZ));
  return Math.sqrt(dx * dx + dz * dz);
}

/**
 * 创建违规信息
 * @param type 违规类型
 * @param severity 严重程度
 * @param message 描述信息
 * @param suggestion 修复建议
 * @param position 违规位置
 * @param affectedArea 受影响区域
 * @param affectedDeviceIds 受影响设备ID
 * @returns 违规信息
 */
function createViolation(
  type: Violation['type'],
  severity: Violation['severity'],
  message: string,
  suggestion: string,
  position: Vector3,
  affectedArea: AffectedArea,
  affectedDeviceIds?: string[]
): Violation {
  return {
    id: `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type,
    severity,
    message,
    suggestion,
    position,
    affectedArea,
    affectedDeviceIds
  };
}

/**
 * 基于网格的通断性分析，使用BFS检查从教室入口到出口的通道宽度
 * 入口位于教室前方中央位置，出口位于教室后方
 * @param devicesAABB 所有设备的AABB列表
 * @param classroomWidth 教室宽度
 * @param classroomDepth 教室深度
 * @param minWidth 最小通道宽度
 * @returns 违规信息列表
 */
export function checkFireExitWidth(
  devicesAABB: AABB[],
  classroomWidth: number,
  classroomDepth: number,
  minWidth: number
): Violation[] {
  const violations: Violation[] = [];

  const gridSizeX = Math.ceil(classroomWidth / GRID_RESOLUTION);
  const gridSizeZ = Math.ceil(classroomDepth / GRID_RESOLUTION);

  const halfWidthCells = Math.floor(gridSizeX / 2);
  const halfDepthCells = Math.floor(gridSizeZ / 2);

  const occupancy: boolean[][] = Array(gridSizeX)
    .fill(null)
    .map(() => Array(gridSizeZ).fill(false));

  for (const aabb of devicesAABB) {
    const startX = Math.max(0, Math.floor((aabb.minX + classroomWidth / 2) / GRID_RESOLUTION));
    const endX = Math.min(gridSizeX - 1, Math.ceil((aabb.maxX + classroomWidth / 2) / GRID_RESOLUTION));
    const startZ = Math.max(0, Math.floor((aabb.minZ + classroomDepth / 2) / GRID_RESOLUTION));
    const endZ = Math.min(gridSizeZ - 1, Math.ceil((aabb.maxZ + classroomDepth / 2) / GRID_RESOLUTION));

    for (let x = startX; x <= endX; x++) {
      for (let z = startZ; z <= endZ; z++) {
        occupancy[x][z] = true;
      }
    }
  }

  const entranceX = halfWidthCells;
  const entranceZ = 0;
  const exitX = halfWidthCells;
  const exitZ = gridSizeZ - 1;

  const halfPathWidthCells = Math.ceil(minWidth / 2 / GRID_RESOLUTION);

  function isPathClear(startX: number, startZ: number, endX: number, endZ: number): boolean {
    for (let x = startX; x <= endX; x++) {
      for (let z = startZ; z <= endZ; z++) {
        if (x < 0 || x >= gridSizeX || z < 0 || z >= gridSizeZ) return false;
        if (occupancy[x][z]) return false;
      }
    }
    return true;
  }

  const visited: boolean[][] = Array(gridSizeX)
    .fill(null)
    .map(() => Array(gridSizeZ).fill(false));

  interface QueueItem {
    x: number;
    z: number;
    path: { x: number; z: number }[];
  }

  const queue: QueueItem[] = [
    { x: entranceX, z: entranceZ, path: [{ x: entranceX, z: entranceZ }] }
  ];
  visited[entranceX][entranceZ] = true;

  const directions = [
    { dx: 1, dz: 0 },
    { dx: -1, dz: 0 },
    { dx: 0, dz: 1 },
    { dx: 0, dz: -1 },
    { dx: 1, dz: 1 },
    { dx: 1, dz: -1 },
    { dx: -1, dz: 1 },
    { dx: -1, dz: -1 }
  ];

  let foundPath = false;
  let finalPath: { x: number; z: number }[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;

    if (current.x === exitX && current.z === exitZ) {
      foundPath = true;
      finalPath = current.path;
      break;
    }

    for (const dir of directions) {
      const nx = current.x + dir.dx;
      const nz = current.z + dir.dz;

      if (nx < 0 || nx >= gridSizeX || nz < 0 || nz >= gridSizeZ) continue;
      if (visited[nx][nz]) continue;

      const areaStartX = nx - halfPathWidthCells;
      const areaEndX = nx + halfPathWidthCells;
      const areaStartZ = nz - halfPathWidthCells;
      const areaEndZ = nz + halfPathWidthCells;

      if (!isPathClear(areaStartX, areaStartZ, areaEndX, areaEndZ)) continue;

      visited[nx][nz] = true;
      queue.push({
        x: nx,
        z: nz,
        path: [...current.path, { x: nx, z: nz }]
      });
    }
  }

  if (!foundPath) {
    violations.push(
      createViolation(
        'fire_exit',
        'error',
        `消防通道被阻塞，无法从入口到出口的通道宽度不足 ${minWidth} 米`,
        '请重新规划设备布局，确保消防通道畅通，考虑移除通道上的设备或调整设备位置',
        { x: 0, y: 0, z: 0 },
        {
          minX: -classroomWidth / 2,
          maxX: classroomWidth / 2,
          minZ: -classroomDepth / 2,
          maxZ: classroomDepth / 2
        },
        devicesAABB.map((_, i) => `device_${i}`)
      )
    );
  } else if (finalPath.length > 0) {
    let minClearance = Infinity;
    let bottleneckPos = { x: 0, z: 0 };

    for (const point of finalPath) {
      const worldX = point.x * GRID_RESOLUTION - classroomWidth / 2;
      const worldZ = point.z * GRID_RESOLUTION - classroomDepth / 2;

      for (const aabb of devicesAABB) {
        const dx = Math.max(aabb.minX - worldX, worldX - aabb.maxX, 0);
        const dz = Math.max(aabb.minZ - worldZ, worldZ - aabb.maxZ, 0);
        const dist = Math.sqrt(dx * dx + dz * dz);
        const clearance = dist - minWidth / 2;

        if (clearance < minClearance) {
          minClearance = clearance;
          bottleneckPos = { x: worldX, z: worldZ };
        }
      }
    }

    if (minClearance < minWidth * 0.2) {
      violations.push(
        createViolation(
          'fire_exit',
          'warning',
          '消防通道余量不足，建议增加通道宽度',
          '建议进一步优化通道布局，增加通道两侧设备与通道的距离',
          { x: bottleneckPos.x, y: 0, z: bottleneckPos.z },
          {
            minX: bottleneckPos.x - minWidth,
            maxX: bottleneckPos.x + minWidth,
            minZ: bottleneckPos.z - minWidth,
            maxZ: bottleneckPos.z + minWidth
          }
        )
      );
    }
  }

  return violations;
}

/**
 * 检查设备间距
 * @param devicesAABB 设备AABB列表
 * @param minSpacing 最小间距
 * @param deviceIds 设备ID列表
 * @returns 违规信息列表
 */
export function checkDeviceSpacing(
  devicesAABB: AABB[],
  minSpacing: number,
  deviceIds: string[]
): Violation[] {
  const violations: Violation[] = [];

  for (let i = 0; i < devicesAABB.length; i++) {
    for (let j = i + 1; j < devicesAABB.length; j++) {
      const a = devicesAABB[i];
      const b = devicesAABB[j];
      const distance = calculateAABBDistance(a, b);

      if (distance < minSpacing && distance > 0) {
        const centerX = (a.minX + a.maxX) / 2;
        const centerZ = (a.minZ + a.maxZ) / 2;

        violations.push(
          createViolation(
            'spacing',
            'error',
            `仪器间距不足，当前间距 ${distance.toFixed(2)} 米，最小要求 ${minSpacing} 米`,
            `请将两台仪器分开至少 ${minSpacing} 米以上`,
            { x: centerX, y: 0, z: centerZ },
            {
              minX: Math.min(a.minX, b.minX),
              maxX: Math.max(a.maxX, b.maxX),
              minZ: Math.min(a.minZ, b.minZ),
              maxZ: Math.max(a.maxZ, b.maxZ)
            },
            [deviceIds[i], deviceIds[j]]
          )
        );
      }
    }
  }

  return violations;
}

/**
 * 检查课桌间距
 * @param devicesAABB 设备AABB列表
 * @param minSpacing 最小间距
 * @param deviceIds 设备ID列表
 * @returns 违规信息列表
 */
export function checkDeskSpacing(
  devicesAABB: AABB[],
  minSpacing: number,
  deviceIds: string[]
): Violation[] {
  const violations: Violation[] = [];

  for (let i = 0; i < devicesAABB.length; i++) {
    for (let j = i + 1; j < devicesAABB.length; j++) {
      const a = devicesAABB[i];
      const b = devicesAABB[j];
      const distance = calculateAABBDistance(a, b);

      if (distance < minSpacing && distance > 0) {
        const centerX = (a.minX + a.maxX) / 2;
        const centerZ = (a.minZ + a.maxZ) / 2;

        violations.push(
          createViolation(
            'spacing',
            'warning',
            `课桌间距不足，当前间距 ${distance.toFixed(2)} 米，最小要求 ${minSpacing} 米`,
            `请将两张课桌分开至少 ${minSpacing} 米以上`,
            { x: centerX, y: 0, z: centerZ },
            {
              minX: Math.min(a.minX, b.minX),
              maxX: Math.max(a.maxX, b.maxX),
              minZ: Math.min(a.minZ, b.minZ),
              maxZ: Math.max(a.maxZ, b.maxZ)
            },
            [deviceIds[i], deviceIds[j]]
          )
        );
      }
    }
  }

  return violations;
}

/**
 * 检查设备数量
 * @param deviceCounts 设备数量统计
 * @param constraints 约束条件
 * @returns 违规信息列表
 */
export function checkQuantity(
  deviceCounts: { desk: number; instrument: number },
  constraints: Constraints
): Violation[] {
  const violations: Violation[] = [];

  if (deviceCounts.desk > constraints.maxDeskCount) {
    violations.push(
      createViolation(
        'quantity',
        'error',
        `课桌数量超出限制，当前 ${deviceCounts.desk} 张，最大允许 ${constraints.maxDeskCount} 张`,
        `请移除 ${deviceCounts.desk - constraints.maxDeskCount} 张课桌`,
        { x: 0, y: 0, z: 0 },
        { minX: 0, maxX: 0, minZ: 0, maxZ: 0 }
      )
    );
  }

  if (deviceCounts.instrument > constraints.maxInstrumentCount) {
    violations.push(
      createViolation(
        'quantity',
        'error',
        `仪器数量超出限制，当前 ${deviceCounts.instrument} 台，最大允许 ${constraints.maxInstrumentCount} 台`,
        `请移除 ${deviceCounts.instrument - constraints.maxInstrumentCount} 台仪器`,
        { x: 0, y: 0, z: 0 },
        { minX: 0, maxX: 0, minZ: 0, maxZ: 0 }
      )
    );
  }

  return violations;
}

/**
 * 检查设备是否超出教室边界
 * @param devicesAABB 设备AABB列表
 * @param classroomWidth 教室宽度
 * @param classroomDepth 教室深度
 * @returns 违规信息列表
 */
export function checkBoundaries(
  devicesAABB: AABB[],
  classroomWidth: number,
  classroomDepth: number
): Violation[] {
  const violations: Violation[] = [];

  const halfWidth = classroomWidth / 2;
  const halfDepth = classroomDepth / 2;

  for (let i = 0; i < devicesAABB.length; i++) {
    const aabb = devicesAABB[i];
    let outOfBounds = false;
    let message = '';
    let suggestion = '';

    if (aabb.minX < -halfWidth) {
      outOfBounds = true;
      message += `左侧超出边界 ${Math.abs(aabb.minX + halfWidth).toFixed(2)} 米；`;
      suggestion += '向右移动设备；';
    }
    if (aabb.maxX > halfWidth) {
      outOfBounds = true;
      message += `右侧超出边界 ${(aabb.maxX - halfWidth).toFixed(2)} 米；`;
      suggestion += '向左移动设备；';
    }
    if (aabb.minZ < -halfDepth) {
      outOfBounds = true;
      message += `前方超出边界 ${Math.abs(aabb.minZ + halfDepth).toFixed(2)} 米；`;
      suggestion += '向后移动设备；';
    }
    if (aabb.maxZ > halfDepth) {
      outOfBounds = true;
      message += `后方超出边界 ${(aabb.maxZ - halfDepth).toFixed(2)} 米；`;
      suggestion += '向前移动设备；';
    }

    if (outOfBounds) {
      const centerX = (aabb.minX + aabb.maxX) / 2;
      const centerZ = (aabb.minZ + aabb.maxZ) / 2;

      violations.push(
        createViolation(
          'boundary',
          'error',
          `设备${message}`,
          suggestion,
          { x: centerX, y: 0, z: centerZ },
          {
            minX: Math.max(-halfWidth, aabb.minX),
            maxX: Math.min(halfWidth, aabb.maxX),
            minZ: Math.max(-halfDepth, aabb.minZ),
            maxZ: Math.min(halfDepth, aabb.maxZ)
          },
          [`device_${i}`]
        )
      );
    }
  }

  return violations;
}

/**
 * 检查设备重叠
 * @param devicesAABB 设备AABB列表
 * @returns 违规信息列表
 */
export function checkOverlaps(devicesAABB: AABB[]): Violation[] {
  const violations: Violation[] = [];

  for (let i = 0; i < devicesAABB.length; i++) {
    for (let j = i + 1; j < devicesAABB.length; j++) {
      const a = devicesAABB[i];
      const b = devicesAABB[j];

      if (checkAABBOverlap(a, b)) {
        const overlapMinX = Math.max(a.minX, b.minX);
        const overlapMaxX = Math.min(a.maxX, b.maxX);
        const overlapMinZ = Math.max(a.minZ, b.minZ);
        const overlapMaxZ = Math.min(a.maxZ, b.maxZ);

        const overlapArea =
          (overlapMaxX - overlapMinX) * (overlapMaxZ - overlapMinZ);

        const centerX = (overlapMinX + overlapMaxX) / 2;
        const centerZ = (overlapMinZ + overlapMaxZ) / 2;

        violations.push(
          createViolation(
            'overlap',
            'error',
            `设备发生重叠，重叠面积 ${overlapArea.toFixed(3)} 平方米`,
            '请移动其中一个设备，避免重叠',
            { x: centerX, y: 0, z: centerZ },
            {
              minX: overlapMinX,
              maxX: overlapMaxX,
              minZ: overlapMinZ,
              maxZ: overlapMaxZ
            },
            [`device_${i}`, `device_${j}`]
          )
        );
      }
    }
  }

  return violations;
}

/**
 * 主校验函数，调用所有校验并汇总结果
 * @param request 校验请求
 * @param models 模型数据映射
 * @param constraints 约束条件
 * @returns 校验响应
 */
export function validateScene(
  request: ValidationRequest,
  models: Map<string, any>,
  constraints: Constraints
): ValidationResponse {
  const { devices, classroomSize } = request;
  const violations: Violation[] = [];

  const deviceAABBs: AABB[] = [];
  const deviceIds: string[] = [];
  const deskAABBs: AABB[] = [];
  const deskIds: string[] = [];
  const instrumentAABBs: AABB[] = [];
  const instrumentIds: string[] = [];
  const deviceCounts = { desk: 0, instrument: 0 };

  for (const device of devices) {
    const model = models.get(device.modelId);
    if (!model) continue;

    const aabb = calculateAABB(device, {
      width: model.dimensions.width,
      depth: model.dimensions.depth,
      height: model.dimensions.height
    });

    deviceAABBs.push(aabb);
    deviceIds.push(device.instanceId);

    if (model.category === 'desk') {
      deskAABBs.push(aabb);
      deskIds.push(device.instanceId);
      deviceCounts.desk++;
    } else if (model.category === 'instrument') {
      instrumentAABBs.push(aabb);
      instrumentIds.push(device.instanceId);
      deviceCounts.instrument++;
    }
  }

  violations.push(...checkOverlaps(deviceAABBs));
  violations.push(...checkBoundaries(deviceAABBs, classroomSize.width, classroomSize.depth));
  violations.push(
    ...checkFireExitWidth(
      deviceAABBs,
      classroomSize.width,
      classroomSize.depth,
      constraints.minFireExitWidth
    )
  );
  violations.push(
    ...checkDeviceSpacing(
      instrumentAABBs,
      constraints.minInstrumentSpacing,
      instrumentIds
    )
  );
  violations.push(
    ...checkDeskSpacing(deskAABBs, constraints.minDeskSpacing, deskIds)
  );
  violations.push(...checkQuantity(deviceCounts, constraints));

  const totalDevices = devices.length;
  const errorCount = violations.filter(v => v.severity === 'error').length;
  const passRate = totalDevices > 0 ? Math.max(0, 1 - errorCount / totalDevices) : 1;

  const statistics: ValidationStatistics = {
    totalDevices,
    deskCount: deviceCounts.desk,
    instrumentCount: deviceCounts.instrument,
    passRate
  };

  return {
    isValid: errorCount === 0,
    violations,
    statistics
  };
}

export default {
  calculateAABB,
  checkFireExitWidth,
  checkDeviceSpacing,
  checkDeskSpacing,
  checkQuantity,
  checkBoundaries,
  checkOverlaps,
  validateScene
};
