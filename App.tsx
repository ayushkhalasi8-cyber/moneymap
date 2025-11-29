import React, { useState, useMemo, useEffect } from 'react';
import { AppProvider } from './context/AppContext';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Budgets from './components/Budgets';
import Reports from './components/Reports';
import Login from './components/Login';
import { Sidebar } from './components/Sidebar';
import { MenuIcon, XIcon } from './components/icons/Icons';
import { useLocalStorage } from './hooks/useLocalStorage';
import Bills from './components/Bills';
import Notifications from './components/Notifications';
import AIAssistant from './components/AIAssistant';
import { View, Theme } from './types';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'light');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'light' ? 'dark' : 'light');
    root.classList.add(theme);
  }, [theme]);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };
  
  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveView('dashboard');
  };

  const CurrentView = useMemo(() => {
    switch (activeView) {
      case 'transactions':
        return <Transactions />;
      case 'budgets':
        return <Budgets />;
      case 'reports':
        return <Reports />;
      case 'bills':
        return <Bills />;
      case 'notifications':
        return <Notifications />;
      case 'ai-assistant':
        return <AIAssistant />;
      case 'dashboard':
      default:
        return <Dashboard setActiveView={setActiveView} />;
    }
  }, [activeView]);

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <AppProvider>
      <div className="flex h-screen bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark font-sans">
        <Sidebar 
          activeView={activeView} 
          setActiveView={setActiveView} 
          isSidebarOpen={isSidebarOpen} 
          setIsSidebarOpen={setIsSidebarOpen}
          onLogout={handleLogout}
          theme={theme}
          setTheme={setTheme}
        />

        <main className="flex-1 flex flex-col overflow-hidden">
          <header className="flex items-center justify-between p-4 bg-card-light dark:bg-card-dark border-b border-border-light dark:border-border-dark lg:hidden">
            <h1 className="text-xl font-bold text-primary">MoneyMap</h1>
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-text-secondary-light dark:text-text-secondary-dark focus:outline-none">
              {isSidebarOpen ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
            </button>
          </header>
          
          <div className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8">
            {CurrentView}
          </div>
        </main>
      </div>
    </AppProvider>
  );
};

export default App;