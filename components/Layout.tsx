
import React from 'react';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  onAdminClick: () => void;
  title?: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, onAdminClick, title }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#0f172a] text-slate-100">
      {/* Mobile-first Header */}
      <header className="sticky top-0 z-50 bg-[#0f172a]/80 backdrop-blur-lg border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.href = '/'}>
            <span className="text-2xl">🔥</span>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
              TrendStream
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Admin Icon */}
            {!user && (
              <button 
                onClick={onAdminClick}
                className="p-2 text-slate-500 hover:text-indigo-400 transition-colors"
                title="Admin Login"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
              </button>
            )}

            {user && (
               <div className="flex items-center gap-3">
                 <span className="hidden md:inline text-xs text-slate-400">{user.email}</span>
                 <button 
                   onClick={onLogout}
                   className="text-sm px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                 >
                   Log Out
                 </button>
               </div>
            )}
            {!user && (
               <span className="text-xs px-2 py-1 bg-slate-800 rounded text-slate-400">Guest</span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
        {title && (
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">{title}</h2>
          </div>
        )}
        {children}
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-slate-600 text-sm border-t border-slate-800/50 mt-auto">
        <p>© 2024 TrendStream Inc. All rights reserved.</p>
        <p className="mt-1">Content is aggregated from public sources.</p>
      </footer>
    </div>
  );
};
