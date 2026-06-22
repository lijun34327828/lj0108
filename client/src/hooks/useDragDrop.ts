import { useCallback, useRef } from 'react';
import type { Model } from '../types/model';
import type { Vector3 } from '../types/model';
import { useSceneStore } from '../store/useSceneStore';

interface UseDragDropOptions {
  gridSize?: number;
  onDrop?: (modelId: string, position: Vector3) => void;
  onDeviceMove?: (instanceId: string, position: Vector3) => void;
}

interface DragState {
  isDragging: boolean;
  draggedModel: Model | null;
  draggedDeviceId: string | null;
  dragPosition: Vector3 | null;
}

export const useDragDrop = (options: UseDragDropOptions = {}) => {
  const { gridSize = 0.5, onDrop, onDeviceMove } = options;
  const {
    draggedModel,
    setDraggedModel,
    addDevice,
    updateDevicePosition,
    classroomSize,
  } = useSceneStore();

  const dragStateRef = useRef<DragState>({
    isDragging: false,
    draggedModel: null,
    draggedDeviceId: null,
    dragPosition: null,
  });

  const snapToGrid = useCallback(
    (value: number): number => {
      return Math.round(value / gridSize) * gridSize;
    },
    [gridSize]
  );

  const clampToBounds = useCallback(
    (position: Vector3, modelDimensions?: { width: number; depth: number }): Vector3 => {
      const halfWidth = classroomSize.width / 2;
      const halfDepth = classroomSize.depth / 2;
      const modelHalfWidth = (modelDimensions?.width || 0) / 2;
      const modelHalfDepth = (modelDimensions?.depth || 0) / 2;

      return {
        x: Math.max(-halfWidth + modelHalfWidth, Math.min(halfWidth - modelHalfWidth, position.x)),
        y: position.y,
        z: Math.max(-halfDepth + modelHalfDepth, Math.min(halfDepth - modelHalfDepth, position.z)),
      };
    },
    [classroomSize]
  );

  const handleDragStart = useCallback(
    (e: React.DragEvent, model: Model) => {
      e.dataTransfer.effectAllowed = 'copy';
      e.dataTransfer.setData('modelId', model.id);
      e.dataTransfer.setData('application/json', JSON.stringify(model));
      setDraggedModel(model);
      dragStateRef.current = {
        isDragging: true,
        draggedModel: model,
        draggedDeviceId: null,
        dragPosition: null,
      };
    },
    [setDraggedModel]
  );

  const handleDragEnd = useCallback(() => {
    setDraggedModel(null);
    dragStateRef.current = {
      isDragging: false,
      draggedModel: null,
      draggedDeviceId: null,
      dragPosition: null,
    };
  }, [setDraggedModel]);

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    },
    []
  );

  const handleDrop = useCallback(
    (e: React.DragEvent, position: Vector3) => {
      e.preventDefault();
      const modelId = e.dataTransfer.getData('modelId');
      const modelData = e.dataTransfer.getData('application/json');

      if (modelId) {
        const model = modelData ? JSON.parse(modelData) : null;
        const snappedPosition = {
          x: snapToGrid(position.x),
          y: position.y,
          z: snapToGrid(position.z),
        };
        const clampedPosition = clampToBounds(
          snappedPosition,
          model?.dimensions
        );

        if (onDrop) {
          onDrop(modelId, clampedPosition);
        } else {
          addDevice(modelId, clampedPosition);
        }

        setDraggedModel(null);
        dragStateRef.current.isDragging = false;
      }
    },
    [snapToGrid, clampToBounds, addDevice, onDrop, setDraggedModel]
  );

  const handleDeviceDragStart = useCallback(
    (instanceId: string) => {
      dragStateRef.current = {
        isDragging: true,
        draggedModel: null,
        draggedDeviceId: instanceId,
        dragPosition: null,
      };
    },
    []
  );

  const handleDeviceDragMove = useCallback(
    (instanceId: string, position: Vector3) => {
      const snappedPosition = {
        x: snapToGrid(position.x),
        y: position.y,
        z: snapToGrid(position.z),
      };

      if (onDeviceMove) {
        onDeviceMove(instanceId, snappedPosition);
      } else {
        updateDevicePosition(instanceId, snappedPosition);
      }

      dragStateRef.current.dragPosition = snappedPosition;
    },
    [snapToGrid, updateDevicePosition, onDeviceMove]
  );

  const handleDeviceDragEnd = useCallback(
    (instanceId: string, position: Vector3) => {
      const snappedPosition = {
        x: snapToGrid(position.x),
        y: position.y,
        z: snapToGrid(position.z),
      };
      const clampedPosition = clampToBounds(snappedPosition);

      if (onDeviceMove) {
        onDeviceMove(instanceId, clampedPosition);
      } else {
        updateDevicePosition(instanceId, clampedPosition);
      }

      dragStateRef.current = {
        isDragging: false,
        draggedModel: null,
        draggedDeviceId: null,
        dragPosition: clampedPosition,
      };
    },
    [snapToGrid, clampToBounds, updateDevicePosition, onDeviceMove]
  );

  return {
    isDragging: dragStateRef.current.isDragging,
    draggedModel,
    draggedDeviceId: dragStateRef.current.draggedDeviceId,
    dragPosition: dragStateRef.current.dragPosition,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop,
    handleDeviceDragStart,
    handleDeviceDragMove,
    handleDeviceDragEnd,
    snapToGrid,
    clampToBounds,
  };
};
