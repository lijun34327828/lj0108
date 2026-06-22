/**
 * 违规标注组件
 * 渲染半透明红色立方体标注违规区域，支持脉冲动画和信息气泡
 */
import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Violation } from '../../types/validation';

/**
 * ViolationMarker 组件属性
 */
interface ViolationMarkerProps {
  /** 违规信息 */
  violation: Violation;
  /** 教室高度，用于调整标注高度 */
  classroomHeight?: number;
  /** 是否显示信息气泡 */
  showTooltip?: boolean;
}

/**
 * 根据违规严重程度获取颜色
 */
const getSeverityColor = (severity: string): string => {
  return severity === 'error' ? '#FF4444' : '#FFA500';
};

/**
 * 违规标注组件
 * 在3D场景中标注违规区域，显示脉冲动画和违规信息
 */
export function ViolationMarker({
  violation,
  classroomHeight = 3,
  showTooltip = true,
}: ViolationMarkerProps) {
  // classroomHeight 参数保留用于未来扩展，避免未使用警告
  void classroomHeight;
  const meshRef = useRef<THREE.Mesh>(null);
  const edgesRef = useRef<THREE.LineSegments>(null);
  const [hovered, setHovered] = useState(false);

  const { position, affectedArea, severity, message, suggestion, type } = violation;

  /**
   * 计算受影响区域的尺寸和中心位置
   */
  const { boxSize, boxCenter } = useMemo(() => {
    const width = affectedArea.maxX - affectedArea.minX;
    const depth = affectedArea.maxZ - affectedArea.minZ;
    const height = 0.5; // 标注框高度

    const centerX = (affectedArea.maxX + affectedArea.minX) / 2;
    const centerZ = (affectedArea.maxZ + affectedArea.minZ) / 2;
    const centerY = height / 2 + 0.01; // 略微抬高地平面

    return {
      boxSize: new THREE.Vector3(width, height, depth),
      boxCenter: new THREE.Vector3(centerX, centerY, centerZ),
    };
  }, [affectedArea]);

  /**
   * 半透明红色立方体材质
   */
  const boxMaterial = useMemo(() => {
    const color = new THREE.Color(getSeverityColor(severity));
    return new THREE.MeshStandardMaterial({
      color: color,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }, [severity]);

  /**
   * 边框线材质
   */
  const edgesMaterial = useMemo(() => {
    const color = new THREE.Color(getSeverityColor(severity));
    return new THREE.LineBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.8,
    });
  }, [severity]);

  /**
   * 创建立方体几何体和边框
   */
  const geometry = useMemo(() => {
    return new THREE.BoxGeometry(boxSize.x, boxSize.y, boxSize.z);
  }, [boxSize]);

  const edgesGeometry = useMemo(() => {
    return new THREE.EdgesGeometry(geometry);
  }, [geometry]);

  /**
   * 脉冲动画
   * 使用正弦函数实现呼吸效果
   */
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const pulseScale = 1 + Math.sin(time * 2) * 0.05;

    if (meshRef.current) {
      meshRef.current.scale.setScalar(pulseScale);
    }

    if (edgesRef.current) {
      edgesRef.current.scale.setScalar(pulseScale);
    }
  });

  /**
   * 处理鼠标悬停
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
   * 获取违规类型的中文名称
   */
  const getViolationTypeName = (type: string): string => {
    const typeMap: Record<string, string> = {
      fire_exit: '消防出口',
      spacing: '间距违规',
      quantity: '数量违规',
      boundary: '边界违规',
      overlap: '重叠违规',
    };
    return typeMap[type] || '违规';
  };

  return (
    <group position={[boxCenter.x, boxCenter.y, boxCenter.z]}>
      {/* 半透明红色立方体 */}
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={boxMaterial}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      />

      {/* 边框线 */}
      <lineSegments
        ref={edgesRef}
        geometry={edgesGeometry}
        material={edgesMaterial}
      />

      {/* 位置标记点 */}
      <mesh position={[position.x, 0.1, position.z]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color={getSeverityColor(severity)} />
      </mesh>

      {/* 信息气泡 */}
      {(hovered || showTooltip) && (
        <Html
          position={[0, boxSize.y + 0.5, 0]}
          center
          distanceFactor={10}
          zIndexRange={[100, 0]}
        >
          <div
            className="bg-red-900/95 text-white px-3 py-2 rounded-lg shadow-lg min-w-[200px] max-w-[300px] border border-red-500/50 backdrop-blur-sm"
            style={{
              pointerEvents: 'none',
              animation: 'fadeIn 0.2s ease-out',
            }}
          >
            <div className="font-bold text-sm mb-1 flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: getSeverityColor(severity) }}
              />
              {getViolationTypeName(type)}
              <span className="text-xs opacity-70 font-normal">
                {severity === 'error' ? '错误' : '警告'}
              </span>
            </div>
            <div className="text-xs opacity-90 mb-1">{message}</div>
            {suggestion && (
              <div className="text-xs opacity-70 border-t border-white/20 pt-1 mt-1">
                💡 {suggestion}
              </div>
            )}
          </div>
        </Html>
      )}

      {/* 顶部脉冲指示灯 */}
      <mesh position={[0, boxSize.y + 0.3, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial
          color={getSeverityColor(severity)}
          transparent
          opacity={0.8}
        />
      </mesh>
    </group>
  );
}
