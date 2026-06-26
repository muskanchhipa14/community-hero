import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ReportIssue from './pages/ReportIssue';
import Dashboard from './pages/Dashboard';
import Leaderboard from './pages/Leaderboard';
import Admin from './pages/Admin';
import { Complaint, UserProfile } from './types';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [selectedRole, setSelectedRole] = useState<'citizen' | 'admin'>('citizen');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    email: 'alex@example.com',
    name: 'Alex Rivera',
    points: 250,
    badges: ['First Responder', 'Pothole Patrol', 'Community Sentinel'],
    level: 3
  });

  // Coordinates forward from map clicks to Report page
  const [reportLat, setReportLat] = useState<number | null>(null);
  const [reportLng, setReportLng] = useState<number | null>(null);
  const [reportAddress, setReportAddress] = useState<string | null>(null);

  // Fetch all complaints from backend
  const fetchComplaints = async () => {
    try {
      const res = await fetch('/api/complaints');
      if (res.ok) {
        const data = await res.json();
        setComplaints(data);
      } else {
        console.error('Failed to fetch complaints');
      }
    } catch (err) {
      console.error('Error fetching complaints:', err);
    }
  };

  // Fetch user profile from backend
  const fetchUserProfile = async (email: string, name?: string) => {
    try {
      const nameParam = name ? `?name=${encodeURIComponent(name)}` : '';
      const res = await fetch(`/api/users/${email}${nameParam}`);
      if (res.ok) {
        const data = await res.json();
        setUserProfile(data);
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
    }
  };

  // On boot, load data
  useEffect(() => {
    fetchComplaints();
    fetchUserProfile('alex@example.com', 'Alex Rivera');
  }, []);

  // Handle persona dropdown swapping from Navbar
  const handlePersonaChange = (email: string) => {
    let name = 'Alex Rivera';
    if (email === 'maria@example.com') name = 'Maria Gomez';
    if (email === 'dave@sfgov.org') name = 'Inspector Dave';
    
    fetchUserProfile(email, name);
  };

  // Navigate to Report Issue with pre-set coordinates
  const handleNavigateToReport = (lat?: number, lng?: number, address?: string) => {
    if (lat && lng && address) {
      setReportLat(lat);
      setReportLng(lng);
      setReportAddress(address);
    } else {
      setReportLat(null);
      setReportLng(null);
      setReportAddress(null);
    }
    setCurrentTab('report');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="app-container">
      
      {/* Interactive Header / Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          // clear coordinates once they leave report tab to avoid stale state
          if (tab !== 'report') {
            setReportLat(null);
            setReportLng(null);
            setReportAddress(null);
          }
        }}
        userProfile={userProfile}
        selectedRole={selectedRole}
        setSelectedRole={setSelectedRole}
        onPersonaChange={handlePersonaChange}
      />

      {/* Main Pages Router Content */}
      <main className="flex-1" id="main-content">
        {currentTab === 'home' && (
          <Home
            complaints={complaints}
            userProfile={userProfile}
            onRefresh={fetchComplaints}
            onUpdateUserProfile={setUserProfile}
            onNavigateToReport={handleNavigateToReport}
          />
        )}

        {currentTab === 'report' && (
          <ReportIssue
            userProfile={userProfile}
            initialLat={reportLat}
            initialLng={reportLng}
            initialAddress={reportAddress}
            onRefresh={fetchComplaints}
            onUpdateUserProfile={setUserProfile}
            onNavigateHome={() => setCurrentTab('home')}
          />
        )}

        {currentTab === 'dashboard' && (
          <Dashboard />
        )}

        {currentTab === 'leaderboard' && (
          <Leaderboard />
        )}

        {currentTab === 'admin' && (
          <Admin
            complaints={complaints}
            onRefresh={fetchComplaints}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-center text-xs text-slate-400 font-mono">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p>© 2026 Community Hero Inc. Empowering Municipal Resiliency via Multi-Agent Systems.</p>
        </div>
      </footer>

    </div>
  );
}
