export interface Model {
  id: string;
  name: string;
  category: 'desk' | 'instrument' | 'fire' | 'other';
  width: number;
  depth: number;
  height: number;
  color?: string;
  isHighPrecision?: boolean;
  description: string;
}

export const MODELS: Model[] = [
  {
    id: 'desk_standard',
    name: '标准课桌',
    category: 'desk',
    width: 0.6,
    depth: 1.2,
    height: 0.75,
    color: '木色',
    description: '标准学生课桌，适用于教室和普通实验室'
  },
  {
    id: 'desk_stool',
    name: '实验凳',
    category: 'desk',
    width: 0.3,
    depth: 0.3,
    height: 0.45,
    color: '灰色',
    description: '可叠放实验凳，节省空间'
  },
  {
    id: 'instrument_microscope',
    name: '显微镜',
    category: 'instrument',
    width: 0.3,
    depth: 0.4,
    height: 0.5,
    color: '银灰色',
    description: '光学显微镜，用于生物和材料观察'
  },
  {
    id: 'instrument_centrifuge',
    name: '离心机',
    category: 'instrument',
    width: 0.4,
    depth: 0.4,
    height: 0.3,
    color: '白色',
    description: '台式离心机，用于样品分离'
  },
  {
    id: 'instrument_incubator',
    name: '培养箱',
    category: 'instrument',
    width: 0.6,
    depth: 0.6,
    height: 1.2,
    color: '银灰色',
    description: '恒温培养箱，用于微生物和细胞培养'
  },
  {
    id: 'instrument_analyzer',
    name: '分析仪',
    category: 'instrument',
    width: 0.8,
    depth: 0.6,
    height: 1.5,
    color: '白色',
    isHighPrecision: true,
    description: '高精度分析仪器，需放置在稳定环境'
  },
  {
    id: 'fire_exit_sign',
    name: '通道标识',
    category: 'fire',
    width: 0.1,
    depth: 0.4,
    height: 0.6,
    color: '红色',
    description: '消防通道指示标识，必须清晰可见'
  },
  {
    id: 'other_cabinet',
    name: '储物柜',
    category: 'other',
    width: 0.5,
    depth: 1.0,
    height: 1.8,
    color: '深灰色',
    description: '物品储物柜，用于存放实验器材和资料'
  },
  {
    id: 'other_lectern',
    name: '讲台',
    category: 'other',
    width: 0.8,
    depth: 1.5,
    height: 1.1,
    color: '木色',
    description: '教师讲台，配备多媒体接口'
  },
  {
    id: 'other_projector',
    name: '投影仪',
    category: 'other',
    width: 0.4,
    depth: 0.4,
    height: 0.15,
    color: '黑色',
    description: '高清投影仪，用于教学演示'
  }
];

export const MODEL_CATEGORIES = {
  desk: { name: '课桌类', icon: 'desk' },
  instrument: { name: '实验仪器', icon: 'flask' },
  fire: { name: '消防设施', icon: 'fire' },
  other: { name: '其他设备', icon: 'box' }
};
