import type { Level, Constraints, ClassroomSize } from '../types';

export const DIFFICULTY_LABELS: Record<number, string> = {
  1: '入门',
  2: '简单',
  3: '中等',
  4: '困难',
  5: '专家',
};

const createConstraints = (
  minFireExitWidth: number,
  minInstrumentSpacing: number,
  minDeskSpacing: number,
  maxDeskCount: number,
  maxInstrumentCount: number,
  requireFireExitMarkers: boolean = true
): Constraints => ({
  minFireExitWidth,
  minInstrumentSpacing,
  minDeskSpacing,
  maxDeskCount,
  maxInstrumentCount,
  requireFireExitMarkers,
});

const createClassroomSize = (
  width: number,
  depth: number,
  height: number = 3.5
): ClassroomSize => ({
  width,
  depth,
  height,
});

export const LEVELS: Level[] = [
  {
    id: 'level_1',
    name: '入门级教室',
    description: '基础教室布局，学习基本的空间规划原则',
    difficulty: 1,
    classroomSize: createClassroomSize(8, 10, 3.5),
    constraints: createConstraints(1.2, 0.8, 0.6, 15, 3),
    availableModelIds: [
      'desk_standard',
      'desk_stool',
      'other_lectern',
      'fire_exit_sign',
    ],
    requiredModels: [
      { modelId: 'desk_standard', minCount: 5, maxCount: 15 },
      { modelId: 'fire_exit_sign', minCount: 1, maxCount: 2 },
    ],
    unlockRewardModelIds: [
      'instrument_microscope',
      'instrument_centrifuge',
      'other_cabinet',
    ],
  },
  {
    id: 'level_2',
    name: '标准实验室',
    description: '标准化学/物理实验室，需要合理安排实验设备',
    difficulty: 2,
    classroomSize: createClassroomSize(10, 12, 3.8),
    constraints: createConstraints(1.5, 1.0, 0.8, 20, 8),
    availableModelIds: [
      'desk_standard',
      'desk_stool',
      'instrument_microscope',
      'instrument_centrifuge',
      'other_cabinet',
      'other_lectern',
      'fire_exit_sign',
    ],
    requiredModels: [
      { modelId: 'desk_standard', minCount: 8, maxCount: 20 },
      { modelId: 'instrument_microscope', minCount: 2, maxCount: 8 },
      { modelId: 'fire_exit_sign', minCount: 2, maxCount: 4 },
    ],
    unlockRewardModelIds: ['instrument_incubator', 'instrument_analyzer'],
  },
  {
    id: 'level_3',
    name: '精密仪器室',
    description: '高精度仪器实验室，对环境和间距要求严格',
    difficulty: 3,
    classroomSize: createClassroomSize(12, 15, 4.0),
    constraints: createConstraints(1.8, 1.5, 0.9, 25, 12),
    availableModelIds: [
      'desk_standard',
      'desk_stool',
      'instrument_microscope',
      'instrument_centrifuge',
      'instrument_incubator',
      'instrument_analyzer',
      'other_cabinet',
      'other_lectern',
      'fire_exit_sign',
    ],
    requiredModels: [
      { modelId: 'desk_standard', minCount: 10, maxCount: 25 },
      { modelId: 'instrument_analyzer', minCount: 1, maxCount: 3 },
      { modelId: 'instrument_incubator', minCount: 2, maxCount: 5 },
      { modelId: 'fire_exit_sign', minCount: 2, maxCount: 4 },
    ],
    unlockRewardModelIds: ['other_projector'],
  },
  {
    id: 'level_4',
    name: '综合实训区',
    description: '多功能综合实训区域，多种设备混合布置',
    difficulty: 4,
    classroomSize: createClassroomSize(15, 18, 4.2),
    constraints: createConstraints(2.0, 1.8, 1.0, 35, 18),
    availableModelIds: [
      'desk_standard',
      'desk_stool',
      'instrument_microscope',
      'instrument_centrifuge',
      'instrument_incubator',
      'instrument_analyzer',
      'other_cabinet',
      'other_lectern',
      'other_projector',
      'fire_exit_sign',
    ],
    requiredModels: [
      { modelId: 'desk_standard', minCount: 15, maxCount: 35 },
      { modelId: 'instrument_analyzer', minCount: 2, maxCount: 5 },
      { modelId: 'instrument_incubator', minCount: 3, maxCount: 8 },
      { modelId: 'other_projector', minCount: 1, maxCount: 2 },
      { modelId: 'fire_exit_sign', minCount: 3, maxCount: 6 },
    ],
    unlockRewardModelIds: [],
  },
  {
    id: 'level_5',
    name: '大型实验中心',
    description: '完整的大型实验中心规划，所有设备可用，考验综合规划能力',
    difficulty: 5,
    classroomSize: createClassroomSize(20, 25, 4.5),
    constraints: createConstraints(2.4, 2.0, 1.2, 50, 25),
    availableModelIds: [
      'desk_standard',
      'desk_stool',
      'instrument_microscope',
      'instrument_centrifuge',
      'instrument_incubator',
      'instrument_analyzer',
      'other_cabinet',
      'other_lectern',
      'other_projector',
      'fire_exit_sign',
    ],
    requiredModels: [
      { modelId: 'desk_standard', minCount: 25, maxCount: 50 },
      { modelId: 'instrument_analyzer', minCount: 3, maxCount: 8 },
      { modelId: 'instrument_incubator', minCount: 5, maxCount: 12 },
      { modelId: 'instrument_microscope', minCount: 8, maxCount: 20 },
      { modelId: 'other_projector', minCount: 2, maxCount: 4 },
      { modelId: 'fire_exit_sign', minCount: 4, maxCount: 8 },
    ],
    unlockRewardModelIds: [],
  },
];

export const getLevelById = (id: string): Level | undefined => {
  return LEVELS.find((level) => level.id === id);
};
