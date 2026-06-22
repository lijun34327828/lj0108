/**
 * 教室3D组件
 * 渲染教室的地面、四面墙壁，使用 @react-three/fiber 和 drei 的 Grid
 */
import { useMemo } from 'react';
import { Grid } from '@react-three/drei';
import * as THREE from 'three';
import type { ClassroomSize } from '../../types/level';

/**
 * Classroom 组件属性
 */
interface ClassroomProps {
  /** 教室尺寸 */
  classroomSize: ClassroomSize;
  /** 是否显示网格，默认显示 */
  showGrid?: boolean;
  /** 网格大小，默认0.5米 */
  gridSize?: number;
}

/**
 * 教室3D组件
 * 包含地面、四面墙壁和可选的网格显示
 */
export function Classroom({ classroomSize, showGrid = true, gridSize = 0.5 }: ClassroomProps) {
  const { width, depth, height } = classroomSize;

  /**
   * 墙壁材质配置
   * 使用 useMemo 缓存材质对象，避免重复创建
   */
  const wallMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#f5f5f5',
      roughness: 0.8,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
  }, []);

  /**
   * 地面材质配置
   */
  const floorMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#e8e8e8',
      roughness: 0.9,
      metalness: 0.05,
    });
  }, []);

  /**
   * 墙壁厚度
   */
  const wallThickness = 0.1;

  return (
    <group>
      {/* 网格地面 - 显示0.5m网格线 */}
      {showGrid && (
        <Grid
          args={[width, depth]}
          cellSize={gridSize}
          cellThickness={0.5}
          cellColor="#cccccc"
          sectionSize={1}
          sectionThickness={1}
          sectionColor="#999999"
          fadeDistance={50}
          fadeStrength={1}
          followCamera={false}
          position={[0, 0.001, 0]}
          rotation={[0, 0, 0]}
        />
      )}

      {/* 教室地面 */}
      <mesh
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth]} />
        <primitive object={floorMaterial} attach="material" />
      </mesh>

      {/* 后墙 */}
      <mesh
        position={[0, height / 2, -depth / 2]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[width, height, wallThickness]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* 前墙（开口，留作门/出口） */}
      <mesh
        position={[0, height / 2, depth / 2]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[width, height, wallThickness]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* 左墙 */}
      <mesh
        position={[-width / 2, height / 2, 0]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[wallThickness, height, depth]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* 右墙 */}
      <mesh
        position={[width / 2, height / 2, 0]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[wallThickness, height, depth]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* 墙角线装饰 */}
      <lineSegments position={[0, height, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(width, 0.02, depth)]} />
        <lineBasicMaterial color="#cccccc" />
      </lineSegments>
    </group>
  );
}
