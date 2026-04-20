import { Suspense, lazy } from 'react';
import { useDeviceType } from './hooks/useDeviceType';

const PCGame = lazy(() => import('./components/PCGame'));
const TabletGame = lazy(() => import('./components/TabletGame'));
const MobileGame = lazy(() => import('./components/MobileGame'));

function App() {
  const deviceType = useDeviceType();

  const renderGame = () => {
    switch (deviceType) {
      case 'pc':
        return <PCGame />;
      case 'tablet':
        return <TabletGame />;
      case 'mobile':
        return <MobileGame />;
      default:
        return <PCGame />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-slate-950 text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
        </div>
      }>
        {renderGame()}
      </Suspense>
    </div>
  );
}

export default App;
