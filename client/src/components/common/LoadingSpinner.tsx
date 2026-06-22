interface LoadingSpinnerProps {
  fullscreen?: boolean;
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

const sizeMap = {
  sm: 'w-6 h-6',
  md: 'w-12 h-12',
  lg: 'w-20 h-20',
};

const textSizeMap = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

export function LoadingSpinner({
  fullscreen = false,
  size = 'md',
  text = '加载中...',
}: LoadingSpinnerProps) {
  const spinnerContent = (
    <div className={`flex flex-col items-center justify-center gap-3 ${fullscreen ? 'min-h-screen bg-slate-900/95' : ''}`}>
      <div className="relative">
        <div
          className={`${sizeMap[size]} rounded-full border-2 border-transparent border-t-cyan-400 border-r-cyan-400 animate-spin`}
          style={{ animationDuration: '1s' }}
        />
        <div
          className={`${sizeMap[size]} rounded-full border-2 border-transparent border-b-blue-500 border-l-blue-500 animate-spin absolute top-0 left-0`}
          style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}
        />
        <div
          className={`${sizeMap[size]} rounded-full border-2 border-transparent border-t-teal-300 absolute top-0 left-0 opacity-50`}
          style={{
            animation: 'spin 2s linear infinite',
            clipPath: 'polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 50% 100%)',
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`${size === 'sm' ? 'w-1 h-1' : size === 'md' ? 'w-2 h-2' : 'w-3 h-3'} bg-cyan-400 rounded-full animate-pulse`}
          />
        </div>
      </div>
      {text && (
        <p className={`${textSizeMap[size]} text-cyan-300 font-medium tracking-wider animate-pulse`}>
          {text}
        </p>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/95 backdrop-blur-sm">
        {spinnerContent}
      </div>
    );
  }

  return spinnerContent;
}

export default LoadingSpinner;
