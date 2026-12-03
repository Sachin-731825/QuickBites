import React, { useState } from 'react';
import { QuickBiteProvider } from './context/QuickBiteContext';
import { AppMode } from './types';
import { Navbar } from './components/Navbar';
import { StudentView } from './components/student/StudentView';
import { CartDrawer } from './components/student/CartDrawer';
import { VendorDashboard } from './components/vendor/VendorDashboard';
import { LiveQueueView } from './components/queue/LiveQueueView';

const QuickBiteShell: React.FC = () => {
  const [mode, setMode] = useState<AppMode>('student');
  const [studentTab, setStudentTab] = useState<'browse' | 'orders'>('browse');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(null);

  const handleOrderPlaced = (orderId: string) => {
    setIsCartOpen(false);
    setHighlightedOrderId(orderId);
    setMode('student');
    setStudentTab('orders');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#102B4E]">
      <Navbar
        mode={mode}
        onModeChange={setMode}
        studentTab={studentTab}
        onStudentTabChange={setStudentTab}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {mode === 'student' && (
          <StudentView
            activeTab={studentTab}
            onTabChange={setStudentTab}
            highlightedOrderId={highlightedOrderId}
            onOpenCart={() => setIsCartOpen(true)}
          />
        )}

        {mode === 'vendor' && <VendorDashboard />}

        {mode === 'queue' && <LiveQueueView />}
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderPlaced={handleOrderPlaced}
      />
    </div>
  );
};

export function App() {
  return (
    <QuickBiteProvider>
      <QuickBiteShell />
    </QuickBiteProvider>
  );
}

export default App;
