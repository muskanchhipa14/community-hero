import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, MapPin, ThumbsUp, CheckCircle, Clock, Search, Filter, 
  ChevronRight, Building2, User, Sparkles, MessageSquare, AlertOctagon, RefreshCw, PlusCircle
} from 'lucide-react';
import { Complaint, UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { apiService } from '../services/api';

interface HomeProps {
  complaints: Complaint[];
  userProfile: UserProfile;
  onRefresh: () => void;
  onUpdateUserProfile: (profile: UserProfile) => void;
  onNavigateToReport: (lat?: number, lng?: number, address?: string) => void;
}

export default function Home({
  complaints,
  userProfile,
  onRefresh,
  onUpdateUserProfile,
  onNavigateToReport
}: HomeProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  
  // Verification states
  const [verificationNotes, setVerificationNotes] = useState<string>('');
  const [showVerificationForm, setShowVerificationForm] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };
  
  const categories = ['All', 'Roads & Sidewalks', 'Public Utilities', 'Water & Sanitation', 'Garbage & Sanitation'];
  const statuses = ['All', 'Reported', 'Verified', 'In Progress', 'Resolved'];

  const selectedComplaint = complaints.find(c => c.id === selectedComplaintId);

  // Filter complaints
  const filteredComplaints = complaints.filter(c => {
    // Exclude merged duplicates from direct feed list to reduce clutter, but keep unique ones
    if (c.duplicateOf !== null) return false;

    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || c.status === selectedStatus;
    const matchesSearch = 
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesStatus && matchesSearch;
  });

  // Calculate coordinates for the custom vector map to plot pins
  // Map bounds: Lat (26.8300 to 26.9500), Lng (75.7500 to 75.8500)
  const getMapCoords = (lat: number, lng: number) => {
    const minLat = 26.8300;
    const maxLat = 26.9500;
    const minLng = 75.7500;
    const maxLng = 75.8500;

    // Percentages from top/left
    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = 100 - ((lat - minLat) / (maxLat - minLat)) * 100; // Invert Y for maps

    // Clamp between 5% and 95% to stay on canvas
    return {
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(5, Math.min(95, y))
    };
  };

  // Upvote complaint API call
  const handleUpvote = async (complaintId: string) => {
    try {
      const data = await apiService.upvoteComplaint(complaintId, userProfile.email, userProfile.name);
      onRefresh();
      onUpdateUserProfile(data.userProfile);
      showToast('Support registered successfully! +10 Civic XP awarded.', 'success');
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Failed to upvote', 'error');
    }
  };

  // Verification report API call
  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaintId) return;

    setIsSubmitting(true);
    try {
      const data = await apiService.verifyComplaint(
        selectedComplaintId,
        userProfile.email,
        userProfile.name,
        verificationNotes
      );
      onRefresh();
      onUpdateUserProfile(data.userProfile);
      setVerificationNotes('');
      setShowVerificationForm(false);
      showToast('Site verification logged successfully! +25 Civic XP awarded.', 'success');
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Failed to submit verification', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Click on map background to report an issue there
  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percentX = ((e.clientX - rect.left) / rect.width) * 100;
    const percentY = ((e.clientY - rect.top) / rect.height) * 100;

    // Convert percent back to mock GPS coordinates
    const minLat = 26.8300;
    const maxLat = 26.9500;
    const minLng = 75.7500;
    const maxLng = 75.8500;

    const clickedLng = minLng + (percentX / 100) * (maxLng - minLng);
    const clickedLat = minLat + ((100 - percentY) / 100) * (maxLat - minLat);

    // Dynamic mock addresses based on quad
    let block = Math.floor(100 + Math.random() * 900);
    let street = clickedLng > 75.8000 ? 'M.I. Road' : 'Tonk Road';
    if (clickedLat > 26.9000) street = 'Janpath, C-Scheme';
    const address = `Sector ${block}, ${street}, Jaipur, Rajasthan`;

    onNavigateToReport(clickedLat, clickedLng, address);
  };

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'Critical': return { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200', dot: 'bg-rose-500' };
      case 'High': return { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500' };
      case 'Medium': return { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' };
      default: return { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-400' };
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Resolved': return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: <CheckCircle className="h-3.5 w-3.5 text-emerald-500" /> };
      case 'In Progress': return { bg: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: <Clock className="h-3.5 w-3.5 text-indigo-500" /> };
      case 'Verified': return { bg: 'bg-cyan-50 text-cyan-700 border-cyan-200', icon: <Sparkles className="h-3.5 w-3.5 text-cyan-500" /> };
      default: return { bg: 'bg-slate-50 text-slate-700 border-slate-200', icon: <AlertOctagon className="h-3.5 w-3.5 text-slate-500" /> };
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 relative">
      
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center space-x-2 p-4 rounded-xl border text-xs font-semibold shadow-xl transition-all ${
          toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          <CheckCircle className="h-4 w-4 text-emerald-500" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Hero Header */}
      <div className="relative mb-8 rounded-3xl bg-slate-900 px-6 py-10 shadow-xl overflow-hidden text-white">
        {/* Subtle decorative background gradients */}
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute bottom-0 left-12 h-64 w-64 rounded-full bg-emerald-600/10 blur-3xl" />
        
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/30 px-3.5 py-1.5 rounded-full text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>AI-Driven Civic Action Platform</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Transform Your Neighborhood.<br/>
            Report Problems, Earn Rewards.
          </h1>
          <p className="text-slate-300 text-base mb-6 leading-relaxed">
            Community Hero utilizes Gemini AI agents to analyze citizen reports, flag duplicates in real-time, route work orders to the correct municipal department, and award Civic Points to verified community caretakers.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onNavigateToReport()}
              className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 transition-all text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-900/30 flex items-center space-x-1.5 cursor-pointer"
            >
              <PlusCircle className="h-4.5 w-4.5" />
              <span>Report Local Problem</span>
            </button>
            <button
              onClick={onRefresh}
              className="bg-slate-800 hover:bg-slate-700 active:scale-95 transition-all text-slate-200 border border-slate-700 font-semibold text-sm px-4 py-2.5 rounded-xl flex items-center space-x-1.5 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh Feed</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Map & Core Feed (8 Cols) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Interactive Neighborhood Map */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display text-md font-bold text-slate-900">Neighborhood Dispatch Map</h3>
                <p className="text-xs text-slate-500">Tap anywhere on the map to log a new issue pin there, or select active issues.</p>
              </div>
              <div className="flex items-center space-x-4 text-xs text-slate-600">
                <span className="flex items-center space-x-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  <span>Critical</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                  <span>High</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  <span>Medium</span>
                </span>
              </div>
            </div>

            {/* Simulated Grid Map Container */}
            <div 
              onClick={handleMapClick}
              className="relative h-72 sm:h-96 w-full rounded-xl bg-slate-50 border border-slate-200 overflow-hidden cursor-crosshair group shadow-inner"
              style={{
                backgroundImage: 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)',
                backgroundSize: '24px 24px'
              }}
            >
              {/* Aesthetic Mock City Boundaries, Parks, and Rivers */}
              <div className="absolute top-1/4 left-1/12 h-16 w-32 bg-emerald-50/50 border border-emerald-100 rounded-full flex items-center justify-center text-[10px] text-emerald-700/60 font-medium">Central Park</div>
              <div className="absolute bottom-1/12 right-1/4 h-24 w-24 bg-emerald-50/50 border border-emerald-100 rounded-full flex items-center justify-center text-[10px] text-emerald-700/60 font-medium">Jawahar Circle</div>
              
              {/* Grid Roads */}
              <div className="absolute inset-y-0 left-1/3 w-1.5 bg-slate-200" />
              <div className="absolute inset-y-0 left-2/3 w-1.5 bg-slate-200" />
              <div className="absolute inset-x-0 top-1/3 h-1.5 bg-slate-200" />
              <div className="absolute inset-x-0 top-2/3 h-1.5 bg-slate-200" />

              {/* Dynamic Issue Pins */}
              {complaints.filter(c => c.duplicateOf === null).map((c) => {
                const coords = getMapCoords(c.latitude, c.longitude);
                const colors = getSeverityColor(c.severity);
                const isSelected = c.id === selectedComplaintId;

                return (
                  <button
                    key={c.id}
                    onClick={(e) => {
                      e.stopPropagation(); // prevent adding new report at pin click
                      setSelectedComplaintId(c.id);
                      setShowVerificationForm(false);
                    }}
                    style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 p-2 focus:outline-hidden transition-transform active:scale-95"
                  >
                    {/* Ring animation for selected or high-severity pins */}
                    <span className={`absolute inset-0 rounded-full animate-ping opacity-60 ${colors.dot} ${isSelected ? 'scale-175' : ''}`} />
                    {/* Pin Dot */}
                    <div className={`relative h-4.5 w-4.5 rounded-full border-2 border-white shadow-md flex items-center justify-center ${colors.dot} ${isSelected ? 'scale-125 ring-2 ring-indigo-500' : ''}`} />
                  </button>
                );
              })}

              {/* Hover Instructions Over Map */}
              <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur-xs text-[10px] text-slate-200 px-2.5 py-1 rounded-md font-mono pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                Click anywhere to drop a report pin at that location
              </div>
            </div>
          </div>

          {/* Filtering row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search complaints by keyword, ID, or address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9.5 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-indigo-500 focus:outline-hidden"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center space-x-1 text-slate-500 text-xs">
                <Filter className="h-3.5 w-3.5" />
                <span>Filter:</span>
              </div>
              
              {/* Category Select */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-xs rounded-lg px-2.5 py-1.5 text-slate-700 font-semibold focus:outline-hidden focus:border-indigo-500 cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              {/* Status Select */}
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-xs rounded-lg px-2.5 py-1.5 text-slate-700 font-semibold focus:outline-hidden focus:border-indigo-500 cursor-pointer"
              >
                {statuses.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Live Complaint Grid */}
          <div className="space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900 flex items-center space-x-2">
              <span>Hyperlocal Reports Feed</span>
              <span className="text-xs bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full font-mono">
                {filteredComplaints.length} Unresolved
              </span>
            </h3>

            {filteredComplaints.length === 0 ? (
              <div className="bg-slate-50 rounded-2xl border border-slate-200 border-dashed py-16 text-center">
                <AlertCircle className="h-10 w-10 text-slate-400 mx-auto mb-3" />
                <h4 className="font-semibold text-slate-700 text-sm">No community reports match filters</h4>
                <p className="text-slate-400 text-xs max-w-sm mx-auto mt-1">Try resetting your filters or report a new local problem using the map or button above.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence mode="popLayout">
                  {filteredComplaints.map((c) => {
                    const sevColors = getSeverityColor(c.severity);
                    const statusBadge = getStatusBadge(c.status);
                    const hasUpvoted = c.upvotes.includes(userProfile.email);

                    return (
                      <motion.div
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.25 }}
                        key={c.id}
                        className={`bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                          c.id === selectedComplaintId ? 'ring-2 ring-indigo-500' : ''
                        }`}
                      >
                        <div>
                          {/* Image & Severity Overlay */}
                          <div className="relative h-40 w-full rounded-xl overflow-hidden mb-3 bg-slate-100 border border-slate-100">
                            <img
                              src={c.imageUrl}
                              alt={c.title}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                            {/* Severity Badge */}
                            <div className="absolute top-2.5 left-2.5 flex items-center space-x-1.5 px-2.5 py-1 bg-white/95 backdrop-blur-xs rounded-lg border border-slate-100 shadow-sm text-[10px] font-bold">
                              <span className={`h-2 w-2 rounded-full ${sevColors.dot}`} />
                              <span className={sevColors.text}>{c.severity}</span>
                            </div>
                            
                            {/* AI Priority Score Badge */}
                            <div className="absolute top-2.5 right-2.5 bg-slate-900/90 backdrop-blur-xs text-white px-2 py-1 rounded-lg text-[10px] font-mono border border-slate-800 shadow-sm">
                              Priority: <span className="font-bold text-indigo-400">{c.priorityScore}</span>/100
                            </div>
                          </div>

                          {/* Category and Status Bar */}
                          <div className="flex items-center justify-between text-[11px] mb-2">
                            <span className="font-mono text-slate-500 tracking-wider font-semibold uppercase">{c.category}</span>
                            <span className={`flex items-center space-x-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${statusBadge.bg}`}>
                              {statusBadge.icon}
                              <span>{c.status}</span>
                            </span>
                          </div>

                          {/* Title & Description */}
                          <h4 className="font-display text-sm font-bold text-slate-900 line-clamp-1 mb-1">{c.title}</h4>
                          <p className="text-xs text-slate-500 line-clamp-2 mb-3">{c.description}</p>

                          {/* Location & Address */}
                          <div className="flex items-center space-x-1 text-[11px] text-slate-400 font-medium mb-4">
                            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span className="line-clamp-1">{c.address}</span>
                          </div>
                        </div>

                        {/* Interactive Footer buttons */}
                        <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-2 shrink-0">
                          <button
                            onClick={() => {
                              setSelectedComplaintId(c.id);
                              setShowVerificationForm(false);
                            }}
                            className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center space-x-0.5"
                          >
                            <span>Inspect Case</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>

                          <div className="flex items-center space-x-2">
                            {/* Upvote Button */}
                            <button
                              onClick={() => handleUpvote(c.id)}
                              className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                                hasUpvoted
                                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <ThumbsUp className={`h-3.5 w-3.5 ${hasUpvoted ? 'fill-indigo-600' : ''}`} />
                              <span>{c.upvotes.length}</span>
                            </button>
                          </div>
                        </div>

                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Case Inspector / Dynamic Sidebar (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs sticky top-24">
            {selectedComplaint ? (
              <div className="space-y-4">
                
                {/* ID and Status */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-400 font-semibold">{selectedComplaint.id.toUpperCase()}</span>
                  <button 
                    onClick={() => setSelectedComplaintId(null)}
                    className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
                  >
                    Close
                  </button>
                </div>

                {/* Case Title */}
                <h3 className="font-display text-md font-bold text-slate-900">{selectedComplaint.title}</h3>
                
                {/* Main Photo */}
                <div className="h-44 w-full rounded-xl overflow-hidden border border-slate-100">
                  <img
                    src={selectedComplaint.imageUrl}
                    alt={selectedComplaint.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Severity & AI Priority stats */}
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/50">
                  <div className="text-center border-r border-slate-200/60">
                    <div className="text-[10px] text-slate-400 font-mono font-bold uppercase">Severity</div>
                    <div className={`text-xs font-bold mt-0.5 ${getSeverityColor(selectedComplaint.severity).text}`}>
                      {selectedComplaint.severity}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] text-slate-400 font-mono font-bold uppercase">Priority</div>
                    <div className="text-xs font-black text-indigo-600 mt-0.5">
                      {selectedComplaint.priorityScore}/100
                    </div>
                  </div>
                </div>

                {/* Complaint Description */}
                <div>
                  <h4 className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-mono mb-1">Citizen Statement</h4>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    "{selectedComplaint.description}"
                  </p>
                </div>

                {/* AI Agents Routing Analytics Card */}
                <div className="bg-gradient-to-br from-indigo-50/70 to-purple-50/70 rounded-2xl border border-indigo-100 p-4 space-y-3.5">
                  <div className="flex items-center space-x-1.5 text-indigo-900">
                    <Sparkles className="h-4.5 w-4.5 text-indigo-600" />
                    <h4 className="text-xs font-bold uppercase font-display tracking-tight">Gemini Router Analysis</h4>
                  </div>
                  
                  <div className="space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-slate-500 font-medium">Assigned Agency:</span>
                      <span className="font-semibold text-right text-slate-800 flex items-center space-x-1">
                        <Building2 className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                        <span>{selectedComplaint.department}</span>
                      </span>
                    </div>

                    <div className="flex items-start justify-between">
                      <span className="text-slate-500 font-medium">Urgency Index:</span>
                      <span className="font-bold text-slate-800">
                        {selectedComplaint.urgencyScore} <span className="text-[10px] font-normal text-slate-500">/ 10</span>
                      </span>
                    </div>

                    <div className="flex items-start justify-between">
                      <span className="text-slate-500 font-medium">Est. Resolution:</span>
                      <span className="font-bold text-indigo-700 font-mono">
                        {selectedComplaint.estimatedResolutionTime}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-indigo-100">
                      <span className="text-[10px] text-slate-400 uppercase font-bold font-mono">Action Directive:</span>
                      <p className="text-[11px] text-slate-600 italic leading-relaxed mt-1">
                        "{selectedComplaint.recommendedAction}"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Duplications Panel */}
                {selectedComplaint.duplicateCount > 1 && (
                  <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-3 flex items-start space-x-2">
                    <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h5 className="text-[11px] font-bold text-amber-800 uppercase font-mono">AI Merge Sentinel</h5>
                      <p className="text-[10px] text-amber-700 leading-normal mt-0.5">
                        Detected <span className="font-bold">{selectedComplaint.duplicateCount - 1} duplicate reports</span> nearby. System automatically consolidated reports to boost resolving priority.
                      </p>
                    </div>
                  </div>
                )}

                {/* Physical Verifications List */}
                <div className="border-t border-slate-100 pt-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-bold uppercase font-mono">Verifications</span>
                    <span className="bg-cyan-100 text-cyan-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                      {selectedComplaint.verificationsCount} Community Verified
                    </span>
                  </div>

                  {/* Submit Physical Verification Action */}
                  {!showVerificationForm ? (
                    <button
                      onClick={() => setShowVerificationForm(true)}
                      className="w-full bg-cyan-600 hover:bg-cyan-700 active:scale-95 transition-all text-white font-bold text-xs py-2 rounded-xl text-center cursor-pointer shadow-xs"
                    >
                      Verify Site Physical Presence (+25 Civic XP)
                    </button>
                  ) : (
                    <form onSubmit={handleVerifySubmit} className="space-y-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1">Add Visual Observations</label>
                        <textarea
                          required
                          value={verificationNotes}
                          onChange={(e) => setVerificationNotes(e.target.value)}
                          placeholder="E.g. Verified pothole size is correct, street dark. Water is still leaking..."
                          className="w-full bg-white border border-slate-200 text-xs p-2 rounded-lg focus:border-cyan-500 focus:outline-hidden"
                          rows={2}
                        />
                      </div>
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          type="button"
                          onClick={() => setShowVerificationForm(false)}
                          className="text-[11px] font-bold text-slate-500 px-2 py-1"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-[11px] px-3 py-1 rounded-md cursor-pointer disabled:opacity-50"
                        >
                          {isSubmitting ? 'Logging...' : 'Submit Site Report'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* History Log Trail */}
                <div className="border-t border-slate-100 pt-3">
                  <h4 className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-mono mb-2">Audit Trail Logs</h4>
                  <div className="space-y-3 pl-2.5 border-l border-slate-100">
                    {selectedComplaint.history.map((hist, idx) => (
                      <div key={idx} className="relative text-[11px]">
                        {/* Trail Dot */}
                        <span className="absolute -left-[14.5px] top-1 h-2 w-2 rounded-full bg-slate-300 ring-4 ring-white" />
                        <div className="flex items-center justify-between text-slate-400 font-medium">
                          <span className="font-semibold text-slate-700">{hist.status}</span>
                          <span className="text-[10px] font-mono">{new Date(hist.updatedAt).toLocaleDateString()}</span>
                        </div>
                        <div className="text-slate-500 mt-0.5 leading-normal">
                          {hist.notes}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Logged by: {hist.updatedBy}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className="text-center py-16 text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                <MapPin className="h-10 w-10 text-slate-300 mx-auto mb-3 animate-bounce" />
                <h4 className="font-semibold text-slate-700 text-sm">No Active Inspection</h4>
                <p className="text-slate-400 text-xs max-w-[200px] mx-auto mt-1">Select an issue card from the feed or tap a dispatch pin on the map to start AI and audit logs analysis.</p>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
