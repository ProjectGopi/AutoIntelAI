import React from 'react';
import { Search, MapPin, ChevronDown, Heart } from 'lucide-react';

const Topbar = () => {
  return (
    <header className="h-16 flex items-center justify-between px-6 bg-[var(--color-bg-base)]">
      <div className="flex-1 max-w-2xl">
        <div className="relative flex items-center">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-[var(--color-text-secondary)]" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-16 py-2 bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-full text-sm placeholder-[var(--color-text-secondary)] text-white focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all"
            placeholder="Search for cars, brands, features..."
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
             <div className="flex items-center gap-1">
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-xs font-sans text-[var(--color-text-secondary)] bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded">Ctrl</kbd>
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-xs font-sans text-[var(--color-text-secondary)] bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded">/</kbd>
                <button className="p-1.5 ml-1 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] rounded-full text-white transition-colors">
                  <Search size={14} />
                </button>
             </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6 ml-4">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-lg cursor-pointer hover:bg-[var(--color-bg-surface-hover)] transition-colors">
          <MapPin size={16} className="text-[var(--color-primary)]" />
          <div className="flex flex-col">
            <span className="text-xs font-semibold leading-none">Hyderabad</span>
            <span className="text-[10px] text-[var(--color-text-secondary)]">On-Road Price</span>
          </div>
          <ChevronDown size={14} className="text-[var(--color-text-secondary)] ml-1" />
        </div>

        <div className="relative cursor-pointer">
          <Heart size={20} className="text-[var(--color-text-secondary)] hover:text-red-500 transition-colors" />
          <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full border border-[var(--color-bg-base)]">
            6
          </span>
        </div>

        <div className="w-8 h-8 rounded-full bg-gray-600 border-2 border-[var(--color-primary)] overflow-hidden cursor-pointer">
          <img src="https://i.pravatar.cc/150?img=11" alt="User Avatar" className="w-full h-full object-cover" />
        </div>
      </div>
    </header>
  );
};

export default Topbar;
