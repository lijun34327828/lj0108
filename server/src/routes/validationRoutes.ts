import { Router } from 'express';
import {
  getLevels,
  getLevelById,
  getModels,
  validateScene,
  validatePreview
} from '../controllers/validationController';

/**
 * 校验服务路由配置
 * 定义所有 API 端点及其对应的控制器方法
 */
const router: Router = Router();

/**
 * GET /api/levels
 * 获取所有关卡配置列表
 */
router.get('/levels', getLevels);

/**
 * GET /api/levels/:id
 * 根据 ID 获取单个关卡的详细配置
 */
router.get('/levels/:id', getLevelById);

/**
 * GET /api/models
 * 获取所有可用模型的配置列表
 */
router.get('/models', getModels);

/**
 * POST /api/validate
 * 执行完整的场景校验
 * 请求体需要包含 levelId、devices 和 classroomSize
 */
router.post('/validate', validateScene);

/**
 * POST /api/validate/preview
 * 执行快速预览校验（仅边界和重叠检查）
 * 请求体需要包含 devices 和 classroomSize
 */
router.post('/validate/preview', validatePreview);

export default router;
