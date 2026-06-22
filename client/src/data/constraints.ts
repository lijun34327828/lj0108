export interface ConstraintItem {
  value: number;
  min: number;
  max: number;
  unit: string;
  label: string;
  description: string;
}

export interface DefaultConstraints {
  aisleWidth: ConstraintItem;
  deskSpacing: ConstraintItem;
  instrumentSpacing: ConstraintItem;
  wallClearance: ConstraintItem;
  maxDesks: ConstraintItem;
  maxInstruments: ConstraintItem;
  maxCabinets: ConstraintItem;
}

export const DEFAULT_CONSTRAINTS: DefaultConstraints = {
  aisleWidth: {
    value: 1.2,
    min: 0.8,
    max: 3.0,
    unit: 'm',
    label: '通道宽度',
    description: '人行通道的最小宽度，确保人员通行安全。根据建筑规范，主通道不应小于1.2米，紧急疏散通道不应小于1.5米。'
  },
  deskSpacing: {
    value: 0.6,
    min: 0.3,
    max: 1.5,
    unit: 'm',
    label: '课桌间距',
    description: '相邻课桌之间的最小间距，保证学生就座和起身的舒适度。建议普通教室不小于0.6米。'
  },
  instrumentSpacing: {
    value: 0.8,
    min: 0.5,
    max: 2.5,
    unit: 'm',
    label: '仪器间距',
    description: '实验仪器之间的最小间距，便于操作和维护。精密仪器需要更大的间距以避免相互干扰。'
  },
  wallClearance: {
    value: 0.5,
    min: 0.2,
    max: 1.0,
    unit: 'm',
    label: '墙边距',
    description: '设备与墙壁之间的最小距离，便于清洁和设备检修。'
  },
  maxDesks: {
    value: 15,
    min: 1,
    max: 100,
    unit: '个',
    label: '课桌上限',
    description: '场景内允许放置的课桌/实验凳的最大数量。'
  },
  maxInstruments: {
    value: 3,
    min: 1,
    max: 50,
    unit: '台',
    label: '仪器上限',
    description: '场景内允许放置的实验仪器的最大数量。'
  },
  maxCabinets: {
    value: 5,
    min: 1,
    max: 20,
    unit: '个',
    label: '储物柜上限',
    description: '场景内允许放置的储物柜的最大数量。'
  }
};

export interface ScoreRule {
  id: string;
  name: string;
  description: string;
  points: number;
  condition: string;
}

export const SCORE_RULES: ScoreRule[] = [
  {
    id: 'place_desk',
    name: '放置课桌',
    description: '每成功放置一张课桌获得基础分',
    points: 5,
    condition: '放置课桌时'
  },
  {
    id: 'place_instrument',
    name: '放置仪器',
    description: '每成功放置一台仪器获得基础分',
    points: 15,
    condition: '放置仪器时'
  },
  {
    id: 'place_high_precision',
    name: '高精度仪器奖励',
    description: '放置高精度仪器额外加分',
    points: 25,
    condition: '放置高精度仪器时'
  },
  {
    id: 'aisle_bonus',
    name: '通道优化奖励',
    description: '通道宽度超过最小值时的额外奖励',
    points: 10,
    condition: '通道宽度>1.5m'
  },
  {
    id: 'space_utilization',
    name: '空间利用率',
    description: '根据空间利用率计算奖励分数',
    points: 50,
    condition: '空间利用率>70%'
  },
  {
    id: 'fire_safety',
    name: '消防安全合规',
    description: '消防通道标识正确放置时的奖励',
    points: 30,
    condition: '所有出口可见'
  },
  {
    id: 'no_overlap',
    name: '无重叠惩罚',
    description: '设备重叠时扣除分数',
    points: -20,
    condition: '设备重叠'
  },
  {
    id: 'violate_constraint',
    name: '违反约束惩罚',
    description: '违反间距约束时扣除分数',
    points: -15,
    condition: '违反约束'
  }
];

export const CONSTRAINT_CATEGORIES = {
  spacing: {
    name: '间距约束',
    items: ['aisleWidth', 'deskSpacing', 'instrumentSpacing', 'wallClearance']
  },
  quantity: {
    name: '数量约束',
    items: ['maxDesks', 'maxInstruments', 'maxCabinets']
  }
};
