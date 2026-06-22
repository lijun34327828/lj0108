/**
 * 3D场景状态管理
 * 使用 Zustand 管理场景中的设备、选中状态、拖拽模型等
 */
import { create } from 'zustand';
import type { DeviceInstance, Model, Vector3 } from '../types/model';
import type { ClassroomSize } from '../types/level';

/**
 * 生成唯一实例ID
 */
const generateInstanceId = (): string => {
  return `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * 场景状态接口
 */
interface SceneState {
  /** 场景中的设备实例列表 */
  devices: DeviceInstance[];
  /** 当前选中的设备ID */
  selectedDeviceId: string | null;
  /** 当前正在拖拽的模型 */
  draggedModel: Model | null;
  /** 教室尺寸 */
  classroomSize: ClassroomSize;
  /** 添加设备 */
  addDevice: (modelId: string, position: Vector3, rotation?: Vector3, scale?: Vector3) => void;
  /** 移除设备 */
  removeDevice: (instanceId: string) => void;
  /** 更新设备位置 */
  updateDevicePosition: (instanceId: string, position: Vector3) => void;
  /** 更新设备旋转 */
  updateDeviceRotation: (instanceId: string, rotation: Vector3) => void;
  /** 选中设备 */
  selectDevice: (instanceId: string | null) => void;
  /** 清空场景 */
  clearScene: () => void;
  /** 设置拖拽模型 */
  setDraggedModel: (model: Model | null) => void;
  /** 设置教室尺寸 */
  setClassroomSize: (size: ClassroomSize) => void;
}

/**
 * 默认教室尺寸
 */
const defaultClassroomSize: ClassroomSize = {
  width: 8,
  depth: 10,
  height: 3,
};

/**
 * 场景状态管理 Store
 */
export const useSceneStore = create<SceneState>((set) => ({
  devices: [],
  selectedDeviceId: null,
  draggedModel: null,
  classroomSize: defaultClassroomSize,

  /**
   * 添加设备到场景
   * @param modelId 模型ID
   * @param position 位置坐标
   * @param rotation 旋转角度（可选，默认全0）
   * @param scale 缩放比例（可选，默认全1）
   */
  addDevice: (modelId, position, rotation = { x: 0, y: 0, z: 0 }, scale = { x: 1, y: 1, z: 1 }) => {
    set((state) => ({
      devices: [
        ...state.devices,
        {
          instanceId: generateInstanceId(),
          modelId,
          position: { ...position },
          rotation: { ...rotation },
          scale: { ...scale },
        },
      ],
    }));
  },

  /**
   * 从场景中移除设备
   * @param instanceId 设备实例ID
   */
  removeDevice: (instanceId) => {
    set((state) => ({
      devices: state.devices.filter((device) => device.instanceId !== instanceId),
      selectedDeviceId: state.selectedDeviceId === instanceId ? null : state.selectedDeviceId,
    }));
  },

  /**
   * 更新设备位置
   * @param instanceId 设备实例ID
   * @param position 新位置坐标
   */
  updateDevicePosition: (instanceId, position) => {
    set((state) => ({
      devices: state.devices.map((device) =>
        device.instanceId === instanceId
          ? { ...device, position: { ...position } }
          : device
      ),
    }));
  },

  /**
   * 更新设备旋转
   * @param instanceId 设备实例ID
   * @param rotation 新旋转角度
   */
  updateDeviceRotation: (instanceId, rotation) => {
    set((state) => ({
      devices: state.devices.map((device) =>
        device.instanceId === instanceId
          ? { ...device, rotation: { ...rotation } }
          : device
      ),
    }));
  },

  /**
   * 选中设备
   * @param instanceId 设备实例ID，传null则取消选中
   */
  selectDevice: (instanceId) => {
    set({ selectedDeviceId: instanceId });
  },

  /**
   * 清空场景中的所有设备
   */
  clearScene: () => {
    set({ devices: [], selectedDeviceId: null });
  },

  /**
   * 设置当前正在拖拽的模型
   * @param model 拖拽的模型，传null则清除
   */
  setDraggedModel: (model) => {
    set({ draggedModel: model });
  },

  /**
   * 设置教室尺寸
   * @param size 教室尺寸
   */
  setClassroomSize: (size) => {
    set({ classroomSize: { ...size } });
  },
}));
