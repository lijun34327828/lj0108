import React from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-600 hover:border-emerald-500',
  secondary: 'bg-slate-700 hover:bg-slate-600 text-white border-slate-700 hover:border-slate-600',
  danger: 'bg-red-600 hover:bg-red-500 text-white border-red-600 hover:border-red-500',
  success: 'bg-green-600 hover:bg-green-500 text-white border-green-600 hover:border-green-500',
  outline: 'bg-transparent hover:bg-slate-800 text-slate-300 border-slate-600 hover:border-slate-500',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  onClick,
  ...props
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      {...props}
      disabled={isDisabled}
      onClick={!isDisabled ? onClick : undefined}
      className={`
        inline-flex items-center justify-center gap-2 rounded-lg font-medium border
        transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95'}
        ${className}
      `}
    >
      {loading && <Loader2 className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} animate-spin`} />}
      {!loading && leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
};
