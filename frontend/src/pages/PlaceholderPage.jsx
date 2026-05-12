import React from 'react';
import { Sparkles } from 'lucide-react';
import Topbar from '../components/Topbar';

const PlaceholderPage = ({ title, description }) => {
  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-black/40">
      <Topbar />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="glass-panel p-10 max-w-lg w-full text-center border border-indigo-500/30 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6 border border-indigo-500/30">
              <Sparkles size={32} />
            </div>
            
            <h1 className="text-3xl font-bold text-white mb-3">{title}</h1>
            <p className="text-[var(--color-text-secondary)] mb-8 max-w-md mx-auto leading-relaxed">
              {description || "We are currently training our AI models for this feature. It will be available in an upcoming update!"}
            </p>
            
            <button 
              className="bg-[var(--color-primary)] text-white px-8 py-2.5 rounded-lg text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-colors shadow-[0_0_15px_rgba(99,102,241,0.3)]"
              onClick={() => window.history.back()}
            >
              Go Back
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PlaceholderPage;
