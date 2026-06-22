import React, { useState, useMemo } from 'react';
import { Package } from 'lucide-react';
import { Sidebar } from '../layout/Sidebar';
import { CategoryTabs } from './CategoryTabs';
import { ModelCard } from './ModelCard';
import { useLevelStore } from '../../store/useLevelStore';
import { useSceneStore } from '../../store/useSceneStore';
import { MODELS } from '../../data/models';
import type { ModelCategory, Model } from '../../types/model';
import type { Level as DataLevel } from '../../types/level';

const categoryMap: Record<string, ModelCategory> = {
  desk: 'desk',
  instrument: 'instrument',
  fire: 'fire_exit',
  fire_exit: 'fire_exit',
  other: 'other',
};

const convertToTypeModel = (dataModel: typeof MODELS[0]): Model => {
  return {
    id: dataModel.id,
    name: dataModel.name,
    category: categoryMap[dataModel.category] || 'other',
    isHighPrecision: dataModel.isHighPrecision || false,
    dimensions: {
      width: dataModel.width,
      depth: dataModel.depth,
      height: dataModel.height,
    },
    geometry: 'box',
    material: {
      color: dataModel.color || '#64748b',
      metalness: 0.1,
      roughness: 0.7,
    },
  };
};

export const ModelLibrary: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<ModelCategory>('desk');
  const { currentLevelId, levels } = useLevelStore();
  const { devices } = useSceneStore();

  const currentLevel = useMemo(() => {
    return levels.find((l) => l.id.toString() === currentLevelId);
  }, [levels, currentLevelId]);

  const availableModels = useMemo(() => {
    if (!currentLevel) return [];
    const availableIds = (currentLevel as unknown as DataLevel)?.availableModelIds || [];
    return MODELS.filter((m) => availableIds.includes(m.id)).map(convertToTypeModel);
  }, [currentLevel]);

  const filteredModels = useMemo(() => {
    return availableModels.filter((m) => m.category === activeCategory);
  }, [availableModels, activeCategory]);

  const getModelCount = (modelId: string): number => {
    return devices.filter((d) => d.modelId === modelId).length;
  };

  const getMaxCount = (modelId: string): number => {
    if (!currentLevel) return 999;
    const constraints = currentLevel.constraints;
    if (modelId.startsWith('desk_')) return (constraints as unknown as { maxDeskCount: number }).maxDeskCount ?? 30;
    if (modelId.startsWith('instrument_')) return (constraints as unknown as { maxInstrumentCount: number }).maxInstrumentCount ?? 10;
    if (modelId.startsWith('fire_')) return 5;
    return 10;
  };

  return (
    <Sidebar width={280} position="left">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-emerald-500/20 rounded-lg">
            <Package className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">模型库</h2>
            <p className="text-xs text-slate-400">点击选择模型，再点击场景放置</p>
          </div>
        </div>
      </div>

      <CategoryTabs activeCategory={activeCategory} onCategoryChange={setActiveCategory} />

      <div className="p-3">
        {filteredModels.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">该分类暂无可用模型</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredModels.map((model) => (
              <ModelCard
                key={model.id}
                model={model}
                placedCount={getModelCount(model.id)}
                maxCount={getMaxCount(model.id)}
              />
            ))}
          </div>
        )}
      </div>
    </Sidebar>
  );
};
