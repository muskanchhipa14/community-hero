import React from 'react';
import { Shield, Trophy, Activity, LayoutDashboard, PlusCircle, User, RefreshCw, AlertTriangle } from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userProfile: UserProfile;
  selectedRole: 'citizen' | 'admin';
  setSelectedRole: (role: 'citizen' | 'admin') => void;
  onPersonaChange: (email: string) => void;
}

export default function Navbar({
  currentTab,
  setCurrentTab,
  userProfile,
  selectedRole,
  setSelectedRole,
  onPersonaChange
}: NavbarProps) {
  // Available personas for the hackathon demo
  const personas = [
    { name: 'Alex Rivera', email: 'alex@example.com', role: 'citizen' },
    { name: 'Maria Gomez', email: 'maria@example.com', role: 'citizen' },
    { name: 'Inspector Dave', email: 'dave@sfgov.org', role: 'admin' }
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo */}
        <div 
          onClick={() => setCurrentTab('home')} 
          className="flex cursor-pointer items-center space-x-2.5"
          id="nav-logo"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
            <Shield className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              Community<span className="text-indigo-600">Hero</span>
            </span>
            <span className="hidden sm:block text-[10px] font-mono tracking-widest text-slate-400 uppercase leading-none">
              Hyperlocal Problem Solver
            </span>
          </div>
        </div>

        {/* Tab Switcher */}
        <nav className="hidden md:flex items-center space-x-1 bg-slate-100 p-1 rounded-xl">
          <button
            id="tab-btn-home"
            onClick={() => setCurrentTab('home')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              currentTab === 'home'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Activity className="h-4 w-4 text-indigo-500" />
            <span>Community Feed</span>
          </button>

          <button
            id="tab-btn-report"
            onClick={() => setCurrentTab('report')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              currentTab === 'report'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <PlusCircle className="h-4 w-4 text-emerald-500" />
            <span>Report Issue</span>
          </button>

          <button
            id="tab-btn-dashboard"
            onClick={() => setCurrentTab('dashboard')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              currentTab === 'dashboard'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <LayoutDashboard className="h-4 w-4 text-cyan-500" />
            <span>Impact Stats</span>
          </button>

          <button
            id="tab-btn-leaderboard"
            onClick={() => setCurrentTab('leaderboard')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              currentTab === 'leaderboard'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>Leaderboard</span>
          </button>

          <button
            id="tab-btn-admin"
            onClick={() => {
              setSelectedRole('admin');
              setCurrentTab('admin');
            }}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              currentTab === 'admin'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <AlertTriangle className="h-4 w-4 text-rose-500" />
            <span>Authority Panel</span>
          </button>
        </nav>

        {/* User Stats & Demo Persona Selector */}
        <div className="flex items-center space-x-4">
          
          {/* Points & Level (Only for Citizens) */}
          {selectedRole === 'citizen' && (
            <div className="hidden sm:flex items-center space-x-2.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 rounded-xl px-3 py-1.5 shadow-xs">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-white font-bold text-xs">
                Lvl {userProfile.level}
              </div>
              <div>
                <div className="text-[10px] font-semibold text-amber-700 uppercase leading-none">Civic Points</div>
                <div className="text-sm font-bold text-slate-800 leading-tight">{userProfile.points} <span className="text-xs font-normal text-slate-500">XP</span></div>
              </div>
            </div>
          )}

          {/* Persona Swapping Dropdown */}
          <div className="flex items-center space-x-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1">
            <span className="text-[10px] text-slate-500 font-mono flex items-center space-x-1">
              <RefreshCw className="h-3 w-3 animate-spin-slow text-indigo-500" />
              <span className="hidden lg:inline">Simulate Persona:</span>
            </span>
            <select
              id="persona-selector"
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
              value={userProfile.email === 'dave@sfgov.org' ? 'dave@sfgov.org' : userProfile.email}
              onChange={(e) => {
                const email = e.target.value;
                onPersonaChange(email);
                const persona = personas.find((p) => p.email === email);
                if (persona) {
                  setSelectedRole(persona.role as any);
                  setCurrentTab(persona.role === 'admin' ? 'admin' : 'home');
                }
              }}
            >
              <option value="alex@example.com">Alex (Citizen)</option>
              <option value="maria@example.com">Maria (Active Citizen)</option>
              <option value="dave@sfgov.org">Dave (Municipal Officer)</option>
            </select>
          </div>
        </div>

      </div>

      {/* Mobile Nav Switcher Row */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-100 bg-slate-50/50 py-2 px-1">
        <button
          onClick={() => setCurrentTab('home')}
          className={`flex flex-col items-center space-y-0.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold ${
            currentTab === 'home' ? 'text-indigo-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Activity className="h-4 w-4" />
          <span>Feed</span>
        </button>

        <button
          onClick={() => setCurrentTab('report')}
          className={`flex flex-col items-center space-y-0.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold ${
            currentTab === 'report' ? 'text-indigo-600 font-bold' : 'text-slate-500'
          }`}
        >
          <PlusCircle className="h-4 w-4" />
          <span>Report</span>
        </button>

        <button
          onClick={() => setCurrentTab('dashboard')}
          className={`flex flex-col items-center space-y-0.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold ${
            currentTab === 'dashboard' ? 'text-indigo-600 font-bold' : 'text-slate-500'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Stats</span>
        </button>

        <button
          onClick={() => setCurrentTab('leaderboard')}
          className={`flex flex-col items-center space-y-0.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold ${
            currentTab === 'leaderboard' ? 'text-indigo-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Trophy className="h-4 w-4" />
          <span>Leaderboard</span>
        </button>

        <button
          onClick={() => {
            setSelectedRole('admin');
            setCurrentTab('admin');
          }}
          className={`flex flex-col items-center space-y-0.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold ${
            currentTab === 'admin' ? 'text-indigo-600 font-bold' : 'text-slate-500'
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
          <span>Admin</span>
        </button>
      </div>
    </header>
  );
}
