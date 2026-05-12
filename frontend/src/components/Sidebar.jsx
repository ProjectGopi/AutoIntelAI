import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, SlidersHorizontal, ArrowLeftRight, Sparkles, TrendingUp, Wallet, Bookmark, Bell, Bot } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'Home', path: '/', icon: <Home size={18} /> },
    { name: 'Search Cars', path: '/search', icon: <Search size={18} /> },
    { name: 'Find by Specs', path: '/specs', icon: <SlidersHorizontal size={18} /> },
    { name: 'Compare Cars', path: '/compare', icon: <ArrowLeftRight size={18} /> },
    { name: 'Recommendations', path: '/recommendations', icon: <Sparkles size={18} /> },
    { name: 'Price Predictions', path: '/predictions', icon: <TrendingUp size={18} /> },
    { name: 'Ownership Cost', path: '/cost', icon: <Wallet size={18} /> },
    { name: 'Saved Cars', path: '/saved', icon: <Bookmark size={18} /> },
    { name: 'Alerts', path: '/alerts', icon: <Bell size={18} /> },
  ];

  return (
    <aside className="w-64 h-screen bg-[var(--color-bg-base)] border-r border-[var(--color-border)] flex flex-col p-4">
      <div className="flex items-center gap-2 mb-8 px-2">
        <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-xl">
          AI
        </div>
        <span className="text-xl font-bold tracking-wide">AutoIntel <span className="text-[var(--color-primary)]">AI</span></span>
      </div>

      <nav className="flex-1 overflow-y-auto space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium ${
                isActive
                  ? 'bg-[var(--color-bg-surface-hover)] text-[var(--color-primary)] border border-[var(--color-border)]'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface)] hover:text-white'
              }`
            }
          >
            {item.icon}
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 p-4 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-1">
          <span className="bg-[var(--color-primary)]/20 text-[var(--color-primary)] text-xs px-2 py-0.5 rounded">New</span>
        </div>
        <div className="flex items-center gap-2 mb-2 text-sm font-semibold">
          <Bot size={16} className="text-[var(--color-primary)]" />
          AI Assistant
        </div>
        <p className="text-xs text-[var(--color-text-secondary)] mb-4">Ask anything about cars...</p>
        <div className="flex justify-center">
           <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)] flex items-center justify-center animate-pulse">
              <Bot size={24} className="text-white" />
           </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
