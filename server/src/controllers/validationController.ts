import type { Request, Response } from 'express';
import type {
  ValidationRequest,
  ValidationResponse,
  Violation,
  Level,
  Model,
  AABB
} from '../types';
import { LEVELS, getLevelById as getLevelDataById } from '../data/levels';
import { MODELS } from '../data/models';
import {
  validateScene as fullValidateScene,
  calculateAABB,
  checkOverlaps,
  checkBoundaries
} from '../services/validationEngine';

/**
 * 获取所有关卡配置
 * @param req Express 请求对象
 * @param res Express 响应对象
 */
export const getLevels = (req: Request, res: Response): void => {
  try {
    const levels: Level[] = LEVELS;
    res.status(200).json({
      success: true,
      data: levels,
      message: '获取关卡列表成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取关卡列表失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
};

/**
 * 根据 ID 获取单个关卡配置
 * @param req Express 请求对象，包含 id 参数
 * @param res Express 响应对象
 */
export const getLevelById = (req: Request, res: Response): void => {
  try {
    const { id } = req.params;

    if (!id) {
      res.status(400).json({
        success: false,
        message: '缺少关卡 ID 参数'
      });
      return;
    }

    const level: Level | undefined = getLevelDataById(id);

    if (!level) {
      res.status(404).json({
        success: false,
        message: `未找到 ID 为 ${id} 的关卡`
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: level,
      message: '获取关卡详情成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取关卡详情失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
};

/**
 * 获取所有模型配置
 * @param req Express 请求对象
 * @param res Express 响应对象
 */
export const getModels = (req: Request, res: Response): void => {
  try {
    const models: Model[] = MODELS;
    res.status(200).json({
      success: true,
      data: models,
      message: '获取模型列表成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取模型列表失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
};

/**
 * 执行完整场景校验
 * 调用 validationEngine 执行所有校验规则
 * @param req Express 请求对象，包含校验请求数据
 * @param res Express 响应对象
 */
export const validateScene = (req: Request, res: Response): void => {
  try {
    const request: ValidationRequest = req.body;

    if (!request.levelId || !request.devices || !request.classroomSize) {
      res.status(400).json({
        success: false,
        message: '请求参数不完整，需要 levelId、devices 和 classroomSize'
      });
      return;
    }

    const level: Level | undefined = getLevelDataById(request.levelId);
    if (!level) {
      res.status(404).json({
        success: false,
        message: `未找到 ID 为 ${request.levelId} 的关卡`
      });
      return;
    }

    const modelsMap: Map<string, Model> = new Map();
    for (const model of MODELS) {
      modelsMap.set(model.id, model);
    }

    const result: ValidationResponse = fullValidateScene(
      request,
      modelsMap,
      level.constraints
    );

    res.status(200).json({
      success: true,
      data: result,
      message: result.isValid ? '校验通过' : '校验发现违规项',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '校验过程中发生错误',
      error: error instanceof Error ? error.message : '未知错误',
      timestamp: new Date().toISOString()
    });
  }
};

/**
 * 快速预览校验
 * 只做简化校验（边界检查、重叠检查），不进行复杂的消防通道分析，响应更快
 * @param req Express 请求对象，包含校验请求数据
 * @param res Express 响应对象
 */
export const validatePreview = (req: Request, res: Response): void => {
  try {
    const request: ValidationRequest = req.body;

    if (!request.devices || !request.classroomSize) {
      res.status(400).json({
        success: false,
        message: '请求参数不完整，需要 devices 和 classroomSize'
      });
      return;
    }

    const modelsMap: Map<string, Model> = new Map();
    for (const model of MODELS) {
      modelsMap.set(model.id, model);
    }

    const { devices, classroomSize } = request;
    const violations: Violation[] = [];
    const deviceAABBs: AABB[] = [];
    const deviceIds: string[] = [];
    let deskCount = 0;
    let instrumentCount = 0;

    for (const device of devices) {
      const model = modelsMap.get(device.modelId);
      if (!model) continue;

      const aabb = calculateAABB(device, {
        width: model.dimensions.width,
        depth: model.dimensions.depth,
        height: model.dimensions.height
      });

      deviceAABBs.push(aabb);
      deviceIds.push(device.instanceId);

      if (model.category === 'desk') {
        deskCount++;
      } else if (model.category === 'instrument') {
        instrumentCount++;
      }
    }

    violations.push(...checkOverlaps(deviceAABBs));
    violations.push(...checkBoundaries(deviceAABBs, classroomSize.width, classroomSize.depth));

    const totalDevices = devices.length;
    const errorCount = violations.filter(v => v.severity === 'error').length;
    const passRate = totalDevices > 0 ? Math.max(0, 1 - errorCount / totalDevices) : 1;

    const result: ValidationResponse = {
      isValid: errorCount === 0,
      violations,
      statistics: {
        totalDevices,
        deskCount,
        instrumentCount,
        passRate
      }
    };

    res.status(200).json({
      success: true,
      data: result,
      message: result.isValid ? '快速校验通过' : '快速校验发现违规项',
      isPreview: true,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '快速校验过程中发生错误',
      error: error instanceof Error ? error.message : '未知错误',
      timestamp: new Date().toISOString()
    });
  }
};

export default {
  getLevels,
  getLevelById,
  getModels,
  validateScene,
  validatePreview
};
