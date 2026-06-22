/**
 * 主3D场景组件
 * 使用 @react-three/fiber 的 Canvas 包裹整个场景，集成所有子组件
 */
import { useRef, useMemo, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  PerspectiveCamera,
  Environment,
  Stats,
} from '@react-three/drei';
import * as THREE from 'three';
import { Classroom } from './Classroom';
import { Device } from './Device';
import { GridFloor } from './GridFloor';
import { ViolationMarker } from './ViolationMarker';
import { useSceneStore } from '../../store/useSceneStore';
import { useValidationStore } from '../../store/useValidationStore';
import type { Vector3 } from '../../types/model';
import type { DeviceInstance } from '../../types/model';

/**
 * 场景内部组件属性
 */
interface SceneContentProps {
  showStats?: boolean;
}

/**
 * 场景内部组件
 * 包含所有3D物体，使用 useThree 钩子
 */
function SceneContent({ showStats = false }: SceneContentProps) {
  const groupRef = useRef<THREE.Group>(null);

  /**
   * 从 store 获取状态和操作方法
   */
  const {
    devices,
    selectedDeviceId,
    draggedModel,
    classroomSize,
    addDevice,
    selectDevice,
    updateDevicePosition,
    setDraggedModel,
  } = useSceneStore();

  const { violations } = useValidationStore();

  /**
   * 处理设备点击选中
   */
  const handleDeviceClick = (instanceId: string) => {
    selectDevice(selectedDeviceId === instanceId ? null : instanceId);
  };

  /**
   * 处理设备位置更新（拖拽后）
   */
  const handleDevicePositionChange = (instanceId: string, position: Vector3) => {
    updateDevicePosition(instanceId, position);
  };

  /**
   * 处理放置新模型 - 保持选中状态以支持连续摆放
   */
  const handlePlaceModel = useCallback((modelId: string, position: Vector3) => {
    addDevice(modelId, position);
  }, [addDevice]);

  /**
   * 处理取消放置
   */
  const handleCancelPlacement = useCallback(() => {
    setDraggedModel(null);
  }, [setDraggedModel]);

  /**
   * 处理画布空白区域点击（取消选中）
   */
  const handleCanvasClick = () => {
    selectDevice(null);
  };

  /**
   * ESC 快捷键取消选中
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && draggedModel) {
        setDraggedModel(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [draggedModel, setDraggedModel]);

  /**
   * 计算初始相机位置
   * 基于教室尺寸动态调整
   */
  const initialCameraPosition = useMemo(() => {
    const maxDim = Math.max(classroomSize.width, classroomSize.depth);
    return [maxDim * 0.8, maxDim * 0.8, maxDim * 1.2] as [number, number, number];
  }, [classroomSize]);

  return (
    <group ref={groupRef} onClick={handleCanvasClick}>
      {/* 透视相机 */}
      <PerspectiveCamera
        makeDefault
        position={initialCameraPosition}
        fov={50}
        near={0.1}
        far={1000}
      />

      {/* 轨道控制器 */}
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={2}
        maxDistance={50}
        maxPolarAngle={Math.PI / 2 - 0.1}
        target={[0, 0, 0]}
      />

      {/* 环境光 - 提供整体照明 */}
      <ambientLight intensity={0.4} color="#ffffff" />

      {/* 半球光 - 模拟天空和地面反射 */}
      <hemisphereLight
        color="#ffffff"
        groundColor="#888888"
        intensity={0.6}
        position={[0, 50, 0]}
      />

      {/* 主方向光 - 模拟太阳光，产生阴影 */}
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />

      {/* 辅助方向光 - 提供侧面照明 */}
      <directionalLight
        position={[-10, 10, -10]}
        intensity={0.4}
        color="#88aaff"
      />

      {/* 教室组件 */}
      <Classroom
        classroomSize={classroomSize}
        showGrid={false}
        gridSize={0.5}
      />

      {/* 可吸附的网格地面 */}
      <GridFloor
        classroomSize={classroomSize}
        draggedModel={draggedModel}
        onPlaceModel={handlePlaceModel}
        onCancelPlacement={handleCancelPlacement}
        gridSize={0.5}
        showGridLines={true}
      />

      {/* 渲染所有设备 */}
      {devices.map((device: DeviceInstance) => (
        <Device
          key={device.instanceId}
          modelId={device.modelId}
          instanceId={device.instanceId}
          position={device.position}
          rotation={device.rotation}
          scale={device.scale}
          selected={selectedDeviceId === device.instanceId}
          onClick={handleDeviceClick}
          onPositionChange={handleDevicePositionChange}
          draggable={true}
          gridSize={0.5}
        />
      ))}

      {/* 渲染所有违规标注 */}
      {violations.map((violation) => (
        <ViolationMarker
          key={violation.id}
          violation={violation}
          classroomHeight={classroomSize.height}
          showTooltip={false}
        />
      ))}

      {/* 环境反射 */}
      <Environment preset="city" />

      {/* 性能统计（开发模式） */}
      {(import.meta.env.DEV || showStats) && <Stats />}
    </group>
  );
}

/**
 * ThreeScene 组件属性
 */
interface ThreeSceneProps {
  /** 自定义样式类名 */
  className?: string;
  /** 是否显示性能统计 */
  showStats?: boolean;
}

/**
 * 主3D场景组件
 * 包裹 Canvas 并渲染所有场景内容
 */
export function ThreeScene({ className = '', showStats = false }: ThreeSceneProps) {
  const { draggedModel, setDraggedModel } = useSceneStore();

  return (
    <div className={`w-full h-full relative ${className}`}>
      {draggedModel && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-emerald-500/90 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-3 backdrop-blur-sm">
          <span className="text-sm font-medium">
            正在放置：<strong>{draggedModel.name}</strong>
          </span>
          <span className="text-xs opacity-90">点击地面放置 | 右键或 ESC 取消</span>
          <button
            onClick={() => setDraggedModel(null)}
            className="ml-2 px-2 py-0.5 bg-white/20 hover:bg-white/30 rounded text-xs transition-colors"
          >
            取消
          </button>
        </div>
      )}
      <Canvas
        shadows
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          powerPreference: 'high-performance',
        }}
        dpr={[1, 2]}
        onCreated={({ gl, scene, camera }) => {
          // 初始化场景背景色
          scene.background = new THREE.Color('#f0f0f0');
          // 设置渲染器属性
          gl.setClearColor('#f0f0f0');
          // 相机默认看向场景中心
          camera.lookAt(0, 0, 0);
        }}
      >
        <SceneContent showStats={showStats} />
      </Canvas>
    </div>
  );
}
