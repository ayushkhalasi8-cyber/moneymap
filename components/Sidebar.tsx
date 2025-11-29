import React from 'react';
import { MoneyMapIcon, LayoutDashboard, Receipt, PiggyBank, BarChart3, LogOut, SunIcon, MoonIcon, CalendarIcon, BellIcon, SparklesIcon } from './icons/Icons';
import { View, Theme } from '../types';

interface SidebarProps {
  activeView: View;
  setActiveView: (view: View) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
  onLogout: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const NavItem: React.FC<{
  view: View;
  label: string;
  icon: React.FC<{ className?: string }>;
  activeView: View;
  setActiveView: (view: View) => void;
  setIsSidebarOpen: (isOpen: boolean) => void;
}> = ({ view, label, icon: Icon, activeView, setActiveView, setIsSidebarOpen }) => (
  <button
    onClick={() => {
      setActiveView(view);
      setIsSidebarOpen(false);
    }}
    className={`flex items-center w-full px-4 py-3 text-sm font-medium transition-all duration-200 rounded-lg group ${
      activeView === view
        ? 'bg-gradient-to-r from-primary to-indigo-600 text-white shadow-md'
        : 'text-text-secondary-light dark:text-text-secondary-dark hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-text-primary-light dark:hover:text-text-primary-dark'
    }`}
  >
    <Icon className="w-5 h-5 mr-3 transition-transform duration-200 group-hover:scale-110" />
    <span>{label}</span>
  </button>
);

const ThemeToggle: React.FC<{ theme: Theme, setTheme: (theme: Theme) => void }> = ({ theme, setTheme }) => {
    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    return (
        <div className="flex items-center justify-center mt-4">
            <button
                onClick={toggleTheme}
                className="flex items-center w-full px-4 py-3 text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark transition-colors duration-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
            >
                {theme === 'light' ? <MoonIcon className="w-5 h-5 mr-3" /> : <SunIcon className="w-5 h-5 mr-3" />}
                <span>Switch to {theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
        </div>
    );
}


export const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, isSidebarOpen, setIsSidebarOpen, onLogout, theme, setTheme }) => {
  const navItems = [
    { view: 'dashboard' as View, label: 'Dashboard', icon: LayoutDashboard },
    { view: 'transactions' as View, label: 'Transactions', icon: Receipt },
    { view: 'budgets' as View, label: 'Budgets', icon: PiggyBank },
    { view: 'reports' as View, label: 'Reports', icon: BarChart3 },
    { view: 'ai-assistant' as View, label: 'AI Assistant', icon: SparklesIcon },
    { view: 'bills' as View, label: 'Bills', icon: CalendarIcon },
    { view: 'notifications' as View, label: 'Notifications', icon: BellIcon },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      <div
        className={`fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity lg:hidden ${
          isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsSidebarOpen(false)}
      ></div>

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex flex-col w-64 px-4 py-6 overflow-y-auto bg-card-light dark:bg-card-dark border-r border-border-light dark:border-border-dark transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-center mb-8">
          <MoneyMapIcon className="h-8 w-auto text-primary" />
          <h1 className="ml-2 text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">MoneyMap</h1>
        </div>
        <nav className="space-y-2 flex-grow">
          {navItems.map((item) => (
            <NavItem key={item.view} {...item} activeView={activeView} setActiveView={setActiveView} setIsSidebarOpen={setIsSidebarOpen}/>
          ))}
        </nav>
        <div className="mt-auto">
            <ThemeToggle theme={theme} setTheme={setTheme} />
            <button
                onClick={onLogout}
                className="flex items-center w-full px-4 py-3 mt-2 text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark transition-colors duration-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
            >
                <LogOut className="w-5 h-5 mr-3" />
                <span>Logout</span>
            </button>
        </div>
      </aside>
    </>
  );
};