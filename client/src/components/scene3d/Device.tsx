/**
 * 设备3D组件
 * 根据模型ID从MODELS中获取数据，渲染不同几何体，支持选中高亮和拖拽移动
 */
import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { DragControls, Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { MODELS } from '../../data/models';
import type { Model as TypeModel, Vector3 } from '../../types/model';
import { snapToGrid } from '../../utils/geometry';

/**
 * Device 组件属性
 */
interface DeviceProps {
  /** 模型ID */
  modelId: string;
  /** 实例ID，用于拖拽识别 */
  instanceId: string;
  /** 位置坐标 */
  position: Vector3;
  /** 旋转角度 */
  rotation: Vector3;
  /** 缩放比例 */
  scale: Vector3;
  /** 是否被选中 */
  selected: boolean;
  /** 点击回调 */
  onClick: (instanceId: string) => void;
  /** 位置更新回调 */
  onPositionChange?: (instanceId: string, position: Vector3) => void;
  /** 是否可拖拽，默认可拖拽 */
  draggable?: boolean;
  /** 网格大小，用于吸附，默认0.5米 */
  gridSize?: number;
}

/**
 * 根据颜色名称获取对应的十六进制颜色值
 */
const getColorHex = (colorName?: string): string => {
  const colorMap: Record<string, string> = {
    '木色': '#8B4513',
    '灰色': '#808080',
    '银灰色': '#C0C0C0',
    '白色': '#FFFFFF',
    '红色': '#FF0000',
    '深灰色': '#2F2F2F',
    '黑色': '#000000',
  };
  return colorMap[colorName || ''] || '#8B4513';
};

/**
 * 根据模型类别获取默认颜色
 */
const getCategoryColor = (category: string): string => {
  const colorMap: Record<string, string> = {
    desk: '#D2691E',
    instrument: '#4682B4',
    fire: '#DC143C',
    fire_exit: '#DC143C',
    other: '#696969',
  };
  return colorMap[category] || '#808080';
};

/**
 * 设备3D组件
 * 渲染不同类型的设备几何体，支持选中高亮和拖拽移动
 */
export function Device({
  modelId,
  instanceId,
  position,
  rotation,
  scale,
  selected,
  onClick,
  onPositionChange,
  draggable = true,
  gridSize = 0.5,
}: DeviceProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  /**
   * 从MODELS中查找对应模型数据
   * 兼容 types/model.ts 和 data/models.ts 两种格式
   */
  const modelData = useMemo(() => {
    const model = MODELS.find(m => m.id === modelId);
    if (!model) return null;

    // 统一模型数据格式
    const typeModel = model as unknown as TypeModel;
    const dimensions = typeModel.dimensions || {
      width: (model as any).width || 1,
      depth: (model as any).depth || 1,
      height: (model as any).height || 1,
    };

    const material = typeModel.material || {
      color: getColorHex((model as any).color),
      metalness: 0.1,
      roughness: 0.7,
    };

    return {
      ...model,
      dimensions,
      material,
      geometry: typeModel.geometry || 'box',
      color: getColorHex((model as any).color) || getCategoryColor(model.category),
    };
  }, [modelId]);

  /**
   * 创建设备材质
   * 支持选中和悬停状态的颜色变化
   */
  const deviceMaterial = useMemo(() => {
    if (!modelData) return null;

    const baseColor = new THREE.Color(modelData.color);
    const materialProps = modelData.material || {
      color: modelData.color,
      metalness: 0.1,
      roughness: 0.7,
    };

    return new THREE.MeshStandardMaterial({
      color: baseColor,
      metalness: materialProps.metalness,
      roughness: materialProps.roughness,
    });
  }, [modelData]);

  /**
   * 根据几何体类型创建对应的几何体
   */
  const geometry = useMemo(() => {
    if (!modelData) return null;

    const { width, depth, height } = modelData.dimensions;
    const geometryType = modelData.geometry || 'box';

    switch (geometryType) {
      case 'box':
      default:
        return new THREE.BoxGeometry(width, height, depth);
      case 'cylinder':
        return new THREE.CylinderGeometry(width / 2, width / 2, height, 32);
      case 'sphere':
        return new THREE.SphereGeometry(Math.min(width, depth, height) / 2, 32, 32);
      case 'cone':
        return new THREE.ConeGeometry(width / 2, height, 32);
    }
  }, [modelData]);

  /**
   * 拖拽结束时更新位置并吸附到网格
   */
  const handleDragEnd = () => {
    if (groupRef.current && onPositionChange) {
      const newPosition = {
        x: groupRef.current.position.x,
        y: groupRef.current.position.y,
        z: groupRef.current.position.z,
      };
      const snappedPosition = snapToGrid(newPosition, gridSize);
      onPositionChange(instanceId, snappedPosition);
    }
  };

  /**
   * 处理点击事件
   */
  const handleClick = (e: any) => {
    e.stopPropagation();
    onClick(instanceId);
  };

  /**
   * 处理悬停事件
   */
  const handlePointerOver = (e: any) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  /**
   * 选中时的脉冲动画
   */
  useFrame((state) => {
    if (selected && meshRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.02;
      meshRef.current.scale.setScalar(scale);
    } else if (meshRef.current) {
      meshRef.current.scale.setScalar(1);
    }
  });

  if (!modelData || !geometry || !deviceMaterial) {
    return null;
  }

  // 计算几何体中心偏移，使模型底部对齐地面
  const { height } = modelData.dimensions;
  const centerOffset = height / 2;

  const deviceContent = (
    <group
      ref={groupRef}
      position={[position.x, position.y + centerOffset, position.z]}
      rotation={[rotation.x, rotation.y, rotation.z]}
      scale={[scale.x, scale.y, scale.z]}
    >
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={deviceMaterial}
        castShadow
        receiveShadow
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        {(selected || hovered) && (
          <Outlines
            color={selected ? '#FFD700' : '#00BFFF'}
            thickness={selected ? 0.03 : 0.02}
            transparent
            opacity={0.8}
          />
        )}
      </mesh>

      {/* 设备名称标签（可选，使用 Html 组件） */}
      {/* <Html position={[0, height / 2 + 0.3, 0]} center>
        <div className="bg-black/70 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
          {modelData.name}
        </div>
      </Html> */}
    </group>
  );

  // 如果可拖拽，使用 DragControls 包裹
  if (draggable) {
    return (
      <DragControls
        onDragEnd={handleDragEnd}
        axisLock="y"
        autoTransform
      >
        {deviceContent}
      </DragControls>
    );
  }

  return deviceContent;
}
