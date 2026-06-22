import React from 'react';

interface SidebarProps {
  children: React.ReactNode;
  width?: number;
  position?: 'left' | 'right';
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  children,
  width = 280,
  position = 'left',
  className = '',
}) => {
  return (
    <aside
      className={`
        fixed top-16 bottom-0 bg-slate-800 border-slate-700 overflow-y-auto
        ${position === 'left' ? 'left-0 border-r' : 'right-0 border-l'}
        ${className}
      `}
      style={{ width: `${width}px` }}
    >
      {children}
    </aside>
  );
};
