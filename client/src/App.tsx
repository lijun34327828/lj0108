import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LoadingSpinner } from './components/common/LoadingSpinner';
import { LevelSelectPage } from './pages/LevelSelectPage';
import { ScenePage } from './pages/ScenePage';
import { ResultPage } from './pages/ResultPage';
import { useLevelStore } from './store/useLevelStore';

function AppContent() {
  const { loadProgress } = useLevelStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initApp = async () => {
      loadProgress();
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    };
    initApp();
  }, [loadProgress]);

  if (isLoading) {
    return <LoadingSpinner fullscreen size="lg" text="正在加载系统..." />;
  }

  return (
    <Routes>
      <Route path="/" element={<LevelSelectPage />} />
      <Route path="/level/:id" element={<ScenePage />} />
      <Route path="/level/:id/result" element={<ResultPage />} />
    </Routes>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
