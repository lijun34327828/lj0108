import React, { useRef, useEffect } from 'react';
import { GripVertical, Maximize2 } from 'lucide-react';
import type { Model } from '../../types/model';
import { useSceneStore } from '../../store/useSceneStore';

interface ModelCardProps {
  model: Model;
  placedCount: number;
  maxCount: number;
}

export const ModelCard: React.FC<ModelCardProps> = ({ model, placedCount, maxCount }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { setDraggedModel } = useSceneStore();
  const isMaxed = placedCount >= maxCount;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    ctx.clearRect(0, 0, width, height);

    const w = model.dimensions.width;
    const d = model.dimensions.depth;
    const h = model.dimensions.height;

    const maxDim = Math.max(w, d, h);
    const scale = Math.min(width * 0.6, height * 0.6) / maxDim;

    const offsetX = width / 2;
    const offsetY = height * 0.65;

    const color = model.material?.color || '#64748b';
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);

    const project = (x: number, y: number, z: number) => {
      const isoX = (x - z) * Math.cos(Math.PI / 6);
      const isoY = (x + z) * Math.sin(Math.PI / 6) - y;
      return {
        x: offsetX + isoX * scale,
        y: offsetY + isoY * scale,
      };
    };

    const hw = w / 2;
    const hd = d / 2;

    const p1 = project(-hw, 0, -hd);
    const p2 = project(hw, 0, -hd);
    const p3 = project(hw, 0, hd);
    const p4 = project(-hw, 0, hd);
    const p5 = project(-hw, -h, -hd);
    const p6 = project(hw, -h, -hd);
    const p7 = project(hw, -h, hd);
    const p8 = project(-hw, -h, hd);

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.lineTo(p4.x, p4.y);
    ctx.closePath();
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 1)`;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p5.x, p5.y);
    ctx.lineTo(p8.x, p8.y);
    ctx.lineTo(p4.x, p4.y);
    ctx.closePath();
    ctx.fillStyle = `rgba(${r * 0.7}, ${g * 0.7}, ${b * 0.7}, 0.9)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${r * 0.7}, ${g * 0.7}, ${b * 0.7}, 1)`;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p4.x, p4.y);
    ctx.lineTo(p8.x, p8.y);
    ctx.lineTo(p7.x, p7.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    ctx.fillStyle = `rgba(${r * 0.85}, ${g * 0.85}, ${b * 0.85}, 0.9)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${r * 0.85}, ${g * 0.85}, ${b * 0.85}, 1)`;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p5.x, p5.y);
    ctx.lineTo(p6.x, p6.y);
    ctx.lineTo(p7.x, p7.y);
    ctx.lineTo(p8.x, p8.y);
    ctx.closePath();
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.7)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 1)`;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p5.x, p5.y);
    ctx.lineTo(p6.x, p6.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.closePath();
    ctx.fillStyle = `rgba(${r * 0.8}, ${g * 0.8}, ${b * 0.8}, 0.7)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${r * 0.8}, ${g * 0.8}, ${b * 0.8}, 1)`;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p2.x, p2.y);
    ctx.lineTo(p6.x, p6.y);
    ctx.lineTo(p7.x, p7.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    ctx.fillStyle = `rgba(${r * 0.75}, ${g * 0.75}, ${b * 0.75}, 0.7)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${r * 0.75}, ${g * 0.75}, ${b * 0.75}, 1)`;
    ctx.stroke();
  }, [model]);

  const handleDragStart = (e: React.DragEvent) => {
    if (isMaxed) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('modelId', model.id);
    setDraggedModel(model);
  };

  const handleDragEnd = () => {
    setDraggedModel(null);
  };

  return (
    <div
      draggable={!isMaxed}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`
        relative p-3 bg-slate-700/50 rounded-lg border transition-all cursor-grab active:cursor-grabbing
        ${isMaxed
          ? 'border-slate-600 opacity-50 cursor-not-allowed'
          : 'border-slate-600 hover:border-emerald-500 hover:bg-slate-700 hover:shadow-lg hover:shadow-emerald-500/10'
        }
      `}
    >
      <div className="absolute top-2 right-2 flex items-center gap-1">
        <div
          className={`
            px-1.5 py-0.5 text-xs font-medium rounded
            ${isMaxed ? 'bg-red-500/20 text-red-400' : 'bg-slate-600 text-slate-300'}
          `}
        >
          {placedCount}/{maxCount}
        </div>
      </div>

      <div className="flex items-start gap-2">
        <div className="p-1.5 bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors">
          <GripVertical className="w-4 h-4" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="aspect-video bg-slate-800 rounded overflow-hidden mb-2">
            <canvas ref={canvasRef} className="w-full h-full" />
          </div>

          <h4 className="text-sm font-medium text-white truncate">{model.name}</h4>

          <div className="flex items-center gap-1 mt-1 text-xs text-slate-400">
            <Maximize2 className="w-3 h-3" />
            <span>
              {model.dimensions.width}×{model.dimensions.depth}×{model.dimensions.height}m
            </span>
          </div>

          {model.isHighPrecision && (
            <div className="mt-1.5">
              <span className="inline-flex items-center px-1.5 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 rounded">
                高精度
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
