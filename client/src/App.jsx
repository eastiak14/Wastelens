import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import AIDecisions from './pages/AIDecisions';
import DynamicPricing from './pages/DynamicPricing';
import ShelfVision from './pages/ShelfVision';
import MarketIntelligence from './pages/MarketIntelligence';
import SimulationLab from './pages/SimulationLab';
import Architecture from './pages/Architecture';
import AICopilot from './pages/AICopilot';
import AuthPage from './pages/AuthPage';
import AdminPanel from './pages/AdminPanel';
import { EventProvider } from './context/EventContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Loader } from 'lucide-react';

function AppRoutes() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        <Loader className="w-6 h-6 animate-spin text-emerald-400 mr-2" />
        Loading WASTELENS AI...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="*" element={<AuthPage />} />
      </Routes>
    );
  }

  return (
    <EventProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/ai-decisions" element={<AIDecisions />} />
          <Route path="/pricing" element={<DynamicPricing />} />
          <Route path="/vision" element={<ShelfVision />} />
          <Route path="/market" element={<MarketIntelligence />} />
          <Route path="/simulation" element={<SimulationLab />} />
          <Route path="/architecture" element={<Architecture />} />
          <Route path="/copilot" element={<AICopilot />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </EventProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ThemeProvider>
  );
}
