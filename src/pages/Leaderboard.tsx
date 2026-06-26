import React, { useState, useEffect } from 'react';
import { 
  Trophy, Medal, ShieldCheck, Sparkles, Star, Award, Map, CheckCircle2, ThumbsUp, Activity
} from 'lucide-react';
import { LeaderboardEntry } from '../types';

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/leaderboard');
      if (res.ok) {
        const data = await res.json();
        setEntries(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const CIVIC_XP_RULES = [
    { action: 'Report Unique Local Problem', xp: '+50 XP', desc: 'Successfully report a valid new public hazard analyzed by Gemini.', icon: <Map className="h-5 w-5 text-emerald-600" />, bg: 'bg-emerald-50 border-emerald-100' },
    { action: 'Physical Site Verification', xp: '+25 XP', desc: 'Conduct a site check of an reported issue and log visual details.', icon: <CheckCircle2 className="h-5 w-5 text-cyan-600" />, bg: 'bg-cyan-50 border-cyan-100' },
    { action: 'Report Consolidated Duplicate', xp: '+15 XP', desc: 'Submit details matching an existing report; system merges priority.', icon: <Sparkles className="h-5 w-5 text-indigo-600" />, bg: 'bg-indigo-50 border-indigo-100' },
    { action: 'Upvote & Endorse Issue', xp: '+10 XP', desc: 'Upvote a complaint on feed or map to confirm active neighborhood impact.', icon: <ThumbsUp className="h-5 w-5 text-amber-600" />, bg: 'bg-amber-50 border-amber-100' },
    { action: 'Successful Issue Resolution', xp: '+100 XP', desc: 'Earned automatically when authorities resolve an issue you reported!', icon: <Trophy className="h-5 w-5 text-rose-600" />, bg: 'bg-rose-50 border-rose-100' },
  ];

  const BADGES_GALLERY = [
    { title: 'First Responder', desc: 'Earned by logging your first unique community report.', color: 'from-blue-500 to-cyan-500', icon: <Medal className="h-5 w-5 text-white" /> },
    { title: 'Eco Guardian', desc: 'Earned by logging garbage, sanitation, or trash dumps.', color: 'from-emerald-500 to-teal-500', icon: <Star className="h-5 w-5 text-white" /> },
    { title: 'Community Sentinel', desc: 'Accumulated 150+ XP points by active site checking.', color: 'from-indigo-500 to-purple-500', icon: <ShieldCheck className="h-5 w-5 text-white" /> },
    { title: 'Gold Civic Hero', desc: 'Earned by reaching 500+ XP points and Level 5.', color: 'from-amber-500 to-orange-500', icon: <Award className="h-5 w-5 text-white" /> },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
      </div>
    );
  }

  // Fallback seed entries
  const leaderboardRoster = entries.length > 0 ? entries : [
    { name: 'Maria Gomez', email: 'maria@example.com', points: 340, level: 4, badgesCount: 3 },
    { name: 'Alex Rivera', email: 'alex@example.com', points: 250, level: 3, badgesCount: 3 },
    { name: 'Sarah Jenkins', email: 'sarah@example.com', points: 180, level: 2, badgesCount: 2 },
    { name: 'David Kim', email: 'david@example.com', points: 120, level: 1, badgesCount: 1 }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Page header */}
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-black text-slate-900">Neighborhood Honor Roll</h1>
        <p className="text-xs text-slate-500">Track citizen contributions, check active levels, view merit badges, and earn civic points.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEADERBOARD STANDINGS: 7 Cols */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900 flex items-center space-x-1.5">
              <Trophy className="h-4.5 w-4.5 text-amber-500" />
              <span>Caretaker Rankings</span>
            </h3>
            <span className="text-[10px] font-mono text-indigo-600 font-bold uppercase">SF Division</span>
          </div>

          <div className="divide-y divide-slate-100">
            {leaderboardRoster.map((entry, idx) => {
              const isFirst = idx === 0;
              const isSecond = idx === 1;
              const isThird = idx === 2;

              return (
                <div 
                  key={entry.email}
                  className="px-5 py-4 flex items-center justify-between hover:bg-slate-50/40 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    {/* Position Medals */}
                    <div className="h-7 w-7 flex items-center justify-center shrink-0">
                      {isFirst ? (
                        <span className="text-lg">🥇</span>
                      ) : isSecond ? (
                        <span className="text-lg">🥈</span>
                      ) : isThird ? (
                        <span className="text-lg">🥉</span>
                      ) : (
                        <span className="text-xs font-bold text-slate-400 font-mono">#{idx + 1}</span>
                      )}
                    </div>

                    {/* Citizen Info */}
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{entry.name}</h4>
                      <div className="flex items-center space-x-2 text-[10px] text-slate-400 mt-0.5">
                        <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md font-bold">Lvl {entry.level}</span>
                        <span>•</span>
                        <span>{entry.badgesCount} Merit Badges</span>
                      </div>
                    </div>
                  </div>

                  {/* XP Points */}
                  <div className="text-right">
                    <span className="text-sm font-black text-slate-800">{entry.points}</span>
                    <span className="text-[10px] font-bold text-indigo-500 ml-1 font-mono">XP</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* REWARDS RULEBOOK: 5 Cols */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Rules panel */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">How to Earn XP Points</h3>
              <p className="text-[10px] text-slate-400">Complete verified civic inspections to increase your level on the leaderboard.</p>
            </div>

            <div className="space-y-3">
              {CIVIC_XP_RULES.map((rule) => (
                <div 
                  key={rule.action}
                  className={`p-3 rounded-xl border flex items-start space-x-3 ${rule.bg}`}
                >
                  <div className="p-2 bg-white rounded-lg shadow-xs">
                    {rule.icon}
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <h4 className="text-xs font-bold text-slate-900">{rule.action}</h4>
                      <span className="text-xs font-black text-slate-800 font-mono">{rule.xp}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{rule.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Badges gallery */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">Civic Badges & Honors</h3>
              <p className="text-[10px] text-slate-400 font-medium">Accumulate milestones to unlock merit seals exhibited in your profile.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {BADGES_GALLERY.map((bd) => (
                <div 
                  key={bd.title}
                  className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl flex flex-col items-center text-center space-y-2"
                >
                  <div className={`h-9 w-9 rounded-full bg-gradient-to-br ${bd.color} flex items-center justify-center shadow-md`}>
                    {bd.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{bd.title}</h4>
                    <p className="text-[9px] text-slate-400 mt-1 leading-snug">{bd.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
