import React from 'react';
import { Armchair, FlaskConical, FireExtinguisher, Boxes } from 'lucide-react';
import type { ModelCategory } from '../../types/model';

interface CategoryTabsProps {
  activeCategory: ModelCategory;
  onCategoryChange: (category: ModelCategory) => void;
}

const CATEGORIES: { id: ModelCategory; name: string; icon: React.ReactNode }[] = [
  { id: 'desk', name: '课桌', icon: <Armchair className="w-4 h-4" /> },
  { id: 'instrument', name: '实验仪器', icon: <FlaskConical className="w-4 h-4" /> },
  { id: 'fire_exit', name: '消防设施', icon: <FireExtinguisher className="w-4 h-4" /> },
  { id: 'other', name: '其他', icon: <Boxes className="w-4 h-4" /> },
];

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  activeCategory,
  onCategoryChange,
}) => {
  return (
    <div className="flex border-b border-slate-700">
      {CATEGORIES.map((category) => (
        <button
          key={category.id}
          onClick={() => onCategoryChange(category.id)}
          className={`
            flex-1 flex items-center justify-center gap-1.5 py-3 px-2 text-xs font-medium
            transition-colors border-b-2
            ${activeCategory === category.id
              ? 'text-emerald-400 border-emerald-400 bg-slate-700/50'
              : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-700/30'
            }
          `}
        >
          {category.icon}
          <span>{category.name}</span>
        </button>
      ))}
    </div>
  );
};
