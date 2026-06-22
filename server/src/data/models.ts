import type { Model, ModelCategory } from '../types';

/**
 * 模型数据
 * 与前端保持一致，使用新的类型定义格式
 */
export const MODELS: Model[] = [
  {
    id: 'desk_standard',
    name: '标准课桌',
    category: 'desk',
    isHighPrecision: false,
    dimensions: {
      width: 0.6,
      depth: 1.2,
      height: 0.75
    },
    geometry: 'box',
    material: {
      color: '#8B4513',
      metalness: 0.1,
      roughness: 0.8
    }
  },
  {
    id: 'desk_stool',
    name: '实验凳',
    category: 'desk',
    isHighPrecision: false,
    dimensions: {
      width: 0.3,
      depth: 0.3,
      height: 0.45
    },
    geometry: 'cylinder',
    material: {
      color: '#808080',
      metalness: 0.3,
      roughness: 0.6
    }
  },
  {
    id: 'instrument_microscope',
    name: '显微镜',
    category: 'instrument',
    isHighPrecision: false,
    dimensions: {
      width: 0.3,
      depth: 0.4,
      height: 0.5
    },
    geometry: 'complex',
    material: {
      color: '#C0C0C0',
      metalness: 0.8,
      roughness: 0.3
    }
  },
  {
    id: 'instrument_centrifuge',
    name: '离心机',
    category: 'instrument',
    isHighPrecision: false,
    dimensions: {
      width: 0.4,
      depth: 0.4,
      height: 0.3
    },
    geometry: 'box',
    material: {
      color: '#FFFFFF',
      metalness: 0.2,
      roughness: 0.5
    }
  },
  {
    id: 'instrument_incubator',
    name: '培养箱',
    category: 'instrument',
    isHighPrecision: false,
    dimensions: {
      width: 0.6,
      depth: 0.6,
      height: 1.2
    },
    geometry: 'box',
    material: {
      color: '#C0C0C0',
      metalness: 0.7,
      roughness: 0.4
    }
  },
  {
    id: 'instrument_analyzer',
    name: '分析仪',
    category: 'instrument',
    isHighPrecision: true,
    dimensions: {
      width: 0.8,
      depth: 0.6,
      height: 1.5
    },
    geometry: 'complex',
    material: {
      color: '#FFFFFF',
      metalness: 0.3,
      roughness: 0.4
    }
  },
  {
    id: 'fire_exit_sign',
    name: '通道标识',
    category: 'fire_exit',
    isHighPrecision: false,
    dimensions: {
      width: 0.1,
      depth: 0.4,
      height: 0.6
    },
    geometry: 'box',
    material: {
      color: '#FF0000',
      metalness: 0.1,
      roughness: 0.7
    }
  },
  {
    id: 'other_cabinet',
    name: '储物柜',
    category: 'other',
    isHighPrecision: false,
    dimensions: {
      width: 0.5,
      depth: 1.0,
      height: 1.8
    },
    geometry: 'box',
    material: {
      color: '#404040',
      metalness: 0.5,
      roughness: 0.6
    }
  },
  {
    id: 'other_lectern',
    name: '讲台',
    category: 'other',
    isHighPrecision: false,
    dimensions: {
      width: 0.8,
      depth: 1.5,
      height: 1.1
    },
    geometry: 'box',
    material: {
      color: '#8B4513',
      metalness: 0.1,
      roughness: 0.8
    }
  },
  {
    id: 'other_projector',
    name: '投影仪',
    category: 'other',
    isHighPrecision: false,
    dimensions: {
      width: 0.4,
      depth: 0.4,
      height: 0.15
    },
    geometry: 'box',
    material: {
      color: '#101010',
      metalness: 0.6,
      roughness: 0.5
    }
  }
];

/**
 * 模型类别配置
 */
export const MODEL_CATEGORIES: Record<ModelCategory, { name: string; icon: string }> = {
  desk: { name: '课桌类', icon: 'desk' },
  instrument: { name: '实验仪器', icon: 'flask' },
  fire_exit: { name: '消防设施', icon: 'fire' },
  other: { name: '其他设备', icon: 'box' }
};

/**
 * 根据模型 ID 获取模型数据
 * @param modelId 模型 ID
 * @returns 模型数据或 undefined
 */
export function getModelById(modelId: string): Model | undefined {
  return MODELS.find(model => model.id === modelId);
}

/**
 * 根据类别获取模型列表
 * @param category 模型类别
 * @returns 该类别下的所有模型
 */
export function getModelsByCategory(category: ModelCategory): Model[] {
  return MODELS.filter(model => model.category === category);
}
