/**
 * 网格地面组件
 * 可吸附的网格地面，支持拖拽放置模型，显示0.5m网格线
 */
import { useRef, useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Model } from '../../types/model';
import type { Vector3, Dimensions } from '../../types/model';
import type { ClassroomSize } from '../../types/level';
import { snapToGrid } from '../../utils/geometry';

/**
 * GridFloor 组件属性
 */
interface GridFloorProps {
  /** 教室尺寸 */
  classroomSize: ClassroomSize;
  /** 当前正在拖拽的模型 */
  draggedModel: Model | null;
  /** 放置模型回调 */
  onPlaceModel: (modelId: string, position: Vector3) => void;
  /** 取消放置回调 */
  onCancelPlacement?: () => void;
  /** 网格大小，默认0.5米 */
  gridSize?: number;
  /** 是否显示网格线 */
  showGridLines?: boolean;
}

/**
 * 网格地面组件
 * 提供可吸附的放置表面，支持预览拖拽模型的放置位置
 */
export function GridFloor({
  classroomSize,
  draggedModel,
  onPlaceModel,
  onCancelPlacement,
  gridSize = 0.5,
  showGridLines = true,
}: GridFloorProps) {
  const floorRef = useRef<THREE.Mesh>(null);
  const previewRef = useRef<THREE.Mesh>(null);
  const { raycaster, camera, pointer } = useThree();
  const [previewPosition, setPreviewPosition] = useState<Vector3 | null>(null);
  const [canPlace, setCanPlace] = useState(false);

  const { width, depth } = classroomSize;

  /**
   * 网格材质
   */
  const gridMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
  }, []);

  /**
   * 预览模型材质
   */
  const previewMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: 0x00ff00,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    });
  }, []);

  /**
   * 无法放置时的预览材质
   */
  const invalidPreviewMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: 0xff0000,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    });
  }, []);

  /**
   * 检查位置是否在教室内
   */
  const isInClassroom = (pos: Vector3, dimensions: Dimensions): boolean => {
    const halfWidth = width / 2;
    const halfDepth = depth / 2;
    const margin = 0.1;

    const halfDimWidth = dimensions.width / 2;
    const halfDimDepth = dimensions.depth / 2;

    return (
      pos.x - halfDimWidth >= -halfWidth + margin &&
      pos.x + halfDimWidth <= halfWidth - margin &&
      pos.z - halfDimDepth >= -halfDepth + margin &&
      pos.z + halfDimDepth <= halfDepth - margin
    );
  };

  /**
   * 获取模型尺寸（兼容两种数据格式）
   */
  const getModelDimensions = (model: Model): Dimensions => {
    if ((model as any).dimensions) {
      return (model as any).dimensions;
    }
    return {
      width: (model as any).width || 1,
      depth: (model as any).depth || 1,
      height: (model as any).height || 1,
    };
  };

  /**
   * 每帧更新预览位置
   */
  useFrame(() => {
    if (!draggedModel || !floorRef.current) {
      setPreviewPosition(null);
      return;
    }

    // 从鼠标位置发射射线
    raycaster.setFromCamera(pointer, camera);

    // 检测与地面的交点
    const intersects = raycaster.intersectObject(floorRef.current);

    if (intersects.length > 0) {
      const point = intersects[0].point;

      // 吸附到网格
      const snappedPos = snapToGrid(
        { x: point.x, y: 0, z: point.z },
        gridSize
      );

      // 检查是否可以放置
      const dimensions = getModelDimensions(draggedModel);
      const valid = isInClassroom(snappedPos, dimensions);

      setPreviewPosition(snappedPos);
      setCanPlace(valid);

      // 更新预览模型位置
      if (previewRef.current) {
        previewRef.current.position.set(
          snappedPos.x,
          dimensions.height / 2 + 0.01,
          snappedPos.z
        );
        previewRef.current.material = valid ? previewMaterial : invalidPreviewMaterial;
      }
    } else {
      setPreviewPosition(null);
    }
  });

  /**
   * 处理点击放置
   */
  const handleClick = (e: any) => {
    e.stopPropagation();

    if (draggedModel && previewPosition && canPlace) {
      onPlaceModel(draggedModel.id, previewPosition);
    }
  };

  /**
   * 处理右键点击取消选择
   */
  const handleContextMenu = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggedModel && onCancelPlacement) {
      onCancelPlacement();
    }
  };

  /**
   * 创建预览几何体
   */
  const previewGeometry = useMemo(() => {
    if (!draggedModel) return null;

    const dimensions = getModelDimensions(draggedModel);
    const geometryType = (draggedModel as any).geometry || 'box';

    switch (geometryType) {
      case 'box':
      default:
        return new THREE.BoxGeometry(
          dimensions.width,
          dimensions.height,
          dimensions.depth
        );
      case 'cylinder':
        return new THREE.CylinderGeometry(
          dimensions.width / 2,
          dimensions.width / 2,
          dimensions.height,
          32
        );
      case 'sphere':
        return new THREE.SphereGeometry(
          Math.min(dimensions.width, dimensions.depth, dimensions.height) / 2,
          32,
          32
        );
      case 'cone':
        return new THREE.ConeGeometry(
          dimensions.width / 2,
          dimensions.height,
          32
        );
    }
  }, [draggedModel]);

  return (
    <group>
      {/* 可点击的地面对象（透明，用于射线检测） */}
      <mesh
        ref={floorRef}
        position={[0, 0.002, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      >
        <planeGeometry args={[width, depth]} />
        <primitive object={gridMaterial} attach="material" />
      </mesh>

      {/* 网格线 */}
      {showGridLines && (
        <gridHelper
          args={[Math.max(width, depth), Math.max(width, depth) / gridSize, 0x888888, 0xcccccc]}
          position={[0, 0.003, 0]}
          rotation={[0, 0, 0]}
        />
      )}

      {/* 放置预览 */}
      {draggedModel && previewGeometry && previewPosition && (
        <mesh
          ref={previewRef}
          geometry={previewGeometry}
          material={canPlace ? previewMaterial : invalidPreviewMaterial}
        />
      )}
    </group>
  );
}
