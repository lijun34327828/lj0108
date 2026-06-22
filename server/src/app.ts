import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import validationRoutes from './routes/validationRoutes';

/**
 * 校验服务主应用入口
 * 使用 Express 框架构建 RESTful API 服务
 */
const app: Application = express();

/**
 * 服务监听端口
 */
const PORT: number = 9928;

/**
 * 配置 CORS 跨域中间件
 * 允许所有来源的请求，支持开发环境前后端分离部署
 */
app.use(cors());

/**
 * 配置 JSON 请求体解析中间件
 * 支持解析 application/json 格式的请求数据
 */
app.use(express.json({ limit: '10mb' }));

/**
 * 配置 URL 编码请求体解析中间件
 * 支持解析 application/x-www-form-urlencoded 格式的请求数据
 */
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/**
 * 健康检查接口
 * 用于监控服务运行状态
 */
app.get('/health', (req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    message: '校验服务运行正常',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

/**
 * 挂载校验服务路由
 * 所有 /api 前缀的请求都由 validationRoutes 处理
 */
app.use('/api', validationRoutes);

/**
 * 404 错误处理中间件
 * 处理未匹配到任何路由的请求
 */
app.use((req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: `请求的接口 ${req.method} ${req.path} 不存在`,
    timestamp: new Date().toISOString()
  });
});

/**
 * 全局错误处理中间件
 * 捕获所有未处理的异常并返回统一格式的错误响应
 */
app.use((err: Error, req: Request, res: Response, next: NextFunction): void => {
  console.error('[服务器错误]', err);

  if (res.headersSent) {
    next(err);
    return;
  }

  res.status(500).json({
    success: false,
    message: '服务器内部错误',
    error: err.message,
    timestamp: new Date().toISOString()
  });
});

/**
 * 启动服务并监听指定端口
 */
app.listen(PORT, (): void => {
  console.log(`校验服务运行在 http://localhost:${PORT}`);
  console.log(`健康检查: http://localhost:${PORT}/health`);
  console.log(`API 文档:`);
  console.log(`  GET    http://localhost:${PORT}/api/levels`);
  console.log(`  GET    http://localhost:${PORT}/api/levels/:id`);
  console.log(`  GET    http://localhost:${PORT}/api/models`);
  console.log(`  POST   http://localhost:${PORT}/api/validate`);
  console.log(`  POST   http://localhost:${PORT}/api/validate/preview`);
});

export default app;
