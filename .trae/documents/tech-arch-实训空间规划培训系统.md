## 1. 架构设计

```mermaid
graph TD
    subgraph "前端 (端口 3926)"
        A["React 18 应用层"] --> B["状态管理 (Zustand)"]
        A --> C["路由 (React Router)"]
        A --> D["UI 组件 (TailwindCSS 3)"]
        D --> D1["关卡选择页"]
        D --> D2["3D场景搭建页"]
        D --> D3["校验结果页"]
        A --> E["3D 渲染层"]
        E --> E1["@react-three/fiber"]
        E --> E2["@react-three/drei"]
        E --> E3["Three.js 核心"]
        A --> F["拖拽交互系统"]
        A --> G["客户端校验 (实时预览)"]
    end

    subgraph "后端校验服务 (端口 9928)"
        H["Node.js + Express"] --> I["校验引擎"]
        I --> I1["消防通道宽度检测"]
        I --> I2["设备安全间距检测"]
        I --> I3["设备数量统计"]
        I --> I4["空间尺寸计算"]
        I --> I5["违规区域标注算法"]
        H --> J["关卡配置管理"]
        H --> K["模型元数据管理"]
    end

    subgraph "数据层"
        L["本地存储 (LocalStorage)"] --> L1["用户进度"]
        L --> L2["已解锁模型"]
        M["Mock 数据"] --> M1["关卡配置"]
        M --> M2["模型库"]
        M --> M3["约束参数"]
    end

    G <-->|WebSocket/HTTP| H
    B <--> L
```

## 2. 技术描述

- **前端**: React@18 + TypeScript@5 + Vite@5 + TailwindCSS@3
- **3D 引擎**: Three@0.160 + @react-three/fiber@8 + @react-three/drei@9 + @react-three/postprocessing@2
- **状态管理**: Zustand@4
- **路由**: React Router@6
- **图标**: Lucide React@0.294
- **前端端口**: 3926（Vite 开发服务器）
- **后端**: Node.js + Express@4
- **后端校验服务端口**: 9928
- **数据持久化**: LocalStorage（用户进度）+ Mock 数据（关卡/模型配置）

## 3. 目录结构

```
e:\solo\lj0108\
├── client/                          # 前端应用 (端口 3926)
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/             # 布局组件
│   │   │   ├── level-select/       # 关卡选择组件
│   │   │   ├── scene3d/            # 3D场景组件
│   │   │   ├── model-library/      # 模型库组件
│   │   │   ├── validation/         # 校验相关组件
│   │   │   └── common/             # 通用组件
│   │   ├── store/                  # Zustand 状态管理
│   │   │   ├── useSceneStore.ts    # 3D场景状态
│   │   │   ├── useLevelStore.ts    # 关卡进度状态
│   │   │   └── useValidationStore.ts # 校验状态
│   │   ├── hooks/                  # 自定义 Hooks
│   │   │   ├── useDragDrop.ts      # 拖拽逻辑
│   │   │   ├── useValidation.ts    # 校验逻辑
│   │   │   └── useThreeScene.ts    # Three.js 场景管理
│   │   ├── types/                  # TypeScript 类型定义
│   │   │   ├── model.ts            # 模型类型
│   │   │   ├── level.ts            # 关卡类型
│   │   │   └── validation.ts       # 校验类型
│   │   ├── data/                   # Mock 数据
│   │   │   ├── levels.ts           # 关卡配置
│   │   │   ├── models.ts           # 模型库数据
│   │   │   └── constraints.ts      # 约束参数
│   │   ├── utils/                  # 工具函数
│   │   │   ├── geometry.ts         # 几何计算
│   │   │   └── validation.ts       # 校验算法
│   │   ├── pages/                  # 页面组件
│   │   └── App.tsx
│   ├── vite.config.ts
│   └── package.json
├── server/                          # 后端校验服务 (端口 9928)
│   ├── src/
│   │   ├── controllers/            # 控制器
│   │   ├── services/               # 业务逻辑
│   │   │   └── validationEngine.ts # 校验引擎
│   │   ├── routes/                 # 路由
│   │   └── app.ts
│   └── package.json
└── .trae/documents/
```

## 4. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 关卡选择页 | 展示所有关卡，选择进入 |
| `/level/:id` | 3D场景搭建页 | 核心搭建界面 |
| `/level/:id/result` | 校验结果页 | 展示校验结果和解锁奖励 |

## 5. API 定义

### 5.1 校验服务 API (端口 9928)

```typescript
// 请求类型
interface ValidationRequest {
  levelId: string;
  devices: Array<{
    modelId: string;
    position: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number };
    scale: { x: number; y: number; z: number };
  }>;
  classroomSize: { width: number; depth: number; height: number };
}

// 响应类型
interface ValidationResponse {
  isValid: boolean;
  violations: Violation[];
  statistics: {
    totalDevices: number;
    deskCount: number;
    instrumentCount: number;
    passRate: number;
  };
}

interface Violation {
  id: string;
  type: 'fire_exit' | 'spacing' | 'quantity' | 'boundary' | 'overlap';
  severity: 'warning' | 'error';
  message: string;
  suggestion: string;
  position: { x: number; y: number; z: number };
  affectedArea: {
    minX: number; maxX: number;
    minZ: number; maxZ: number;
  };
  affectedDeviceIds?: string[];
}

// 关卡配置 API
interface LevelConfig {
  id: string;
  name: string;
  description: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  classroomSize: { width: number; depth: number; height: number };
  constraints: {
    minFireExitWidth: number;
    minInstrumentSpacing: number;
    minDeskSpacing: number;
    maxDeskCount: number;
    maxInstrumentCount: number;
  };
  availableModels: string[];
  unlockReward: string[];
}
```

### 5.2 接口列表

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/levels` | 获取所有关卡配置 |
| GET | `/api/levels/:id` | 获取单个关卡配置 |
| GET | `/api/models` | 获取所有可用模型 |
| POST | `/api/validate` | 提交场景进行校验 |
| POST | `/api/validate/preview` | 快速预览校验（轻量级）|

## 6. 数据模型

### 6.1 实体关系图

```mermaid
erDiagram
    LEVEL ||--o{ CONSTRAINT : has
    LEVEL ||--o{ MODEL : "available"
    USER ||--o{ USER_PROGRESS : has
    USER_PROGRESS ||--o| LEVEL : "for"
    USER ||--o{ UNLOCKED_MODEL : has
    UNLOCKED_MODEL ||--o| MODEL : "refers to"
    SCENE ||--o{ DEVICE_INSTANCE : contains
    DEVICE_INSTANCE ||--o| MODEL : "instance of"
```

### 6.2 核心类型定义

```typescript
// 模型定义
interface Model {
  id: string;
  name: string;
  category: 'desk' | 'instrument' | 'fire_exit' | 'other';
  isHighPrecision: boolean;
  dimensions: { width: number; depth: number; height: number };
  geometry: string; // Three.js geometry type or model path
  material: {
    color: string;
    metalness: number;
    roughness: number;
  };
}

// 关卡定义
interface Level {
  id: string;
  name: string;
  description: string;
  difficulty: number;
  classroomSize: { width: number; depth: number; height: number };
  constraints: Constraints;
  availableModelIds: string[];
  requiredModels: { modelId: string; minCount: number; maxCount: number }[];
  unlockRewardModelIds: string[];
}

// 约束参数
interface Constraints {
  minFireExitWidth: number;      // 最小消防通道宽度
  minInstrumentSpacing: number;  // 仪器最小间距
  minDeskSpacing: number;        // 课桌最小间距
  maxDeskCount: number;          // 课桌上限
  maxInstrumentCount: number;    // 仪器上限
  requireFireExitMarkers: boolean; // 是否需要消防通道标识
}

// 用户进度
interface UserProgress {
  levelId: string;
  completed: boolean;
  stars: number;
  bestTime: number;
  unlockedAt: Date;
}
```

## 7. 校验引擎核心算法

### 7.1 AABB 包围盒碰撞检测

```typescript
// 轴对齐包围盒定义
interface AABB {
  minX: number; maxX: number;
  minZ: number; maxZ: number;
  height: number;
}

// 检测两个设备是否重叠
function checkOverlap(a: AABB, b: AABB, spacing: number = 0): boolean {
  return !(a.maxX + spacing <= b.minX || 
           a.minX - spacing >= b.maxX || 
           a.maxZ + spacing <= b.minZ || 
           a.minZ - spacing >= b.maxZ);
}

// 计算两个设备之间的最小距离
function calculateMinDistance(a: AABB, b: AABB): number {
  const dx = Math.max(0, Math.max(a.minX - b.maxX, b.minX - a.maxX));
  const dz = Math.max(0, Math.max(a.minZ - b.maxZ, b.minZ - a.maxZ));
  return Math.sqrt(dx * dx + dz * dz);
}
```

### 7.2 消防通道检测算法

```typescript
// 基于网格的通断性分析
function checkFireExit(
  devices: AABB[], 
  classroomWidth: number, 
  classroomDepth: number, 
  minWidth: number
): Violation[] {
  // 1. 将教室划分为网格单元 (0.1m 精度)
  // 2. 标记设备占用的网格
  // 3. 使用 BFS/DFS 检查是否存在从入口到出口的连续通道
  // 4. 对通道进行宽度测量
  // 5. 返回宽度不足的区域
}
```

## 8. 端口配置

- **前端开发服务器**: 3926 (`vite --port 3926`)
- **后端校验服务**: 9928 (`node server/src/app.ts --port 9928`)
- **两端通信**: HTTP API + WebSocket（实时校验）
