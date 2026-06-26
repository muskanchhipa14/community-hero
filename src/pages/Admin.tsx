import React, { useState } from 'react';
import { 
  Building2, CheckCircle, Clock, Sparkles, AlertOctagon, HelpCircle, 
  MapPin, CheckCircle2, FileText, Send, ChevronRight, User, BadgeAlert
} from 'lucide-react';
import { Complaint } from '../types';
import { apiService } from '../services/api';

interface AdminProps {
  complaints: Complaint[];
  onRefresh: () => void;
}

export default function Admin({ complaints, onRefresh }: AdminProps) {
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<'Reported' | 'Verified' | 'In Progress' | 'Resolved'>('In Progress');
  const [adminNotes, setAdminNotes] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [filterSeverity, setFilterSeverity] = useState<string>('All');
  const [filterDepartment, setFilterDepartment] = useState<string>('All');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const selectedComplaint = complaints.find(c => c.id === selectedComplaintId);

  // Derive active department list for filter
  const departments = ['All', ...Array.from(new Set(complaints.map(c => c.department)))];

  // Filter complaints list
  const filteredComplaints = complaints.filter(c => {
    // Exclude merged duplicates to keep admin dashboard clean
    if (c.duplicateOf !== null) return false;

    const matchesSeverity = filterSeverity === 'All' || c.severity === filterSeverity;
    const matchesDept = filterDepartment === 'All' || c.department === filterDepartment;
    return matchesSeverity && matchesDept;
  });

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaintId) return;

    setIsUpdating(true);
    try {
      await apiService.updateComplaintStatus(
        selectedComplaintId,
        newStatus,
        'Municipal Dispatch Office (MDO)',
        adminNotes || `Work Order status updated to ${newStatus}.`
      );
      onRefresh();
      setAdminNotes('');
      showToast('Work order updated successfully. Citizen ledger synced.', 'success');
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Failed to update status.', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'Critical': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'High': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Medium': return 'bg-amber-50 text-amber-700 border-amber-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Resolved': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'In Progress': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Verified': return 'bg-cyan-50 text-cyan-700 border-cyan-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 relative">
      
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center space-x-2 p-4 rounded-xl border text-xs font-semibold shadow-xl transition-all ${
          toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          <CheckCircle className="h-4 w-4" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-xl sm:text-2xl font-black text-slate-900">Municipal Command Console</h1>
        <p className="text-xs text-slate-500">Authorized panel to review AI routing analysis, manage work orders, and verify citizen completions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT PANEL: Queue (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Admin filters */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Dispatches Filters:</span>
            
            {/* Severity Filter */}
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-xs rounded-lg px-2.5 py-1.5 text-slate-700 font-semibold focus:outline-hidden"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            {/* Department Filter */}
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-xs rounded-lg px-2.5 py-1.5 text-slate-700 font-semibold focus:outline-hidden"
            >
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept === 'All' ? 'All Agencies' : dept}</option>
              ))}
            </select>
          </div>

          {/* Complaints Table Queue */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900">Incident Dispatch Roster</h3>
              <span className="bg-slate-100 text-slate-700 font-mono text-[10px] px-2.5 py-0.5 rounded-full font-bold">
                {filteredComplaints.length} Queue Total
              </span>
            </div>

            {filteredComplaints.length === 0 ? (
              <div className="py-20 text-center text-slate-400">
                <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
                <h4 className="font-semibold text-slate-700 text-sm">Dispatches Clean!</h4>
                <p className="text-slate-400 text-xs mt-1">All issues matching filters are resolved or cleared.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-150">
                {filteredComplaints.map((c) => {
                  const isSelected = c.id === selectedComplaintId;

                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelectedComplaintId(c.id)}
                      className={`p-4 hover:bg-slate-50/50 transition-all cursor-pointer flex items-start justify-between gap-4 ${
                        isSelected ? 'bg-indigo-50/40' : ''
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-[10px] text-slate-400 font-bold">{c.id.toUpperCase()}</span>
                          <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold ${getSeverityBadge(c.severity)}`}>
                            {c.severity}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold ${getStatusBadge(c.status)}`}>
                            {c.status}
                          </span>
                        </div>
                        <h4 className="font-display text-xs sm:text-sm font-bold text-slate-900">{c.title}</h4>
                        <div className="flex items-center space-x-3 text-[11px] text-slate-400 font-medium">
                          <span className="flex items-center space-x-0.5 text-indigo-500">
                            <Building2 className="h-3.5 w-3.5" />
                            <span>{c.department}</span>
                          </span>
                          <span>•</span>
                          <span className="flex items-center space-x-0.5">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>{c.address}</span>
                          </span>
                        </div>
                      </div>

                      <ChevronRight className={`h-4.5 w-4.5 text-slate-300 mt-2 transition-transform ${
                        isSelected ? 'translate-x-1 text-indigo-500' : ''
                      }`} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* RIGHT PANEL: Inspection and Update (5 Cols) */}
        <div className="lg:col-span-5">
          
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs sticky top-24 space-y-4">
            {selectedComplaint ? (
              <div className="space-y-4">
                
                {/* ID Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 font-bold block">DISPATCH WORKSLATE</span>
                    <span className="font-mono text-sm font-bold text-indigo-600">{selectedComplaint.id.toUpperCase()}</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full border text-xs font-bold ${getStatusBadge(selectedComplaint.status)}`}>
                    {selectedComplaint.status}
                  </span>
                </div>

                {/* Info summary */}
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900">{selectedComplaint.title}</h4>
                  <div className="flex items-center space-x-1.5 text-slate-400 text-xs mt-1">
                    <User className="h-3.5 w-3.5" />
                    <span>Reported by: <span className="font-semibold text-slate-700">{selectedComplaint.reportedBy}</span> ({selectedComplaint.reportedByEmail})</span>
                  </div>
                </div>

                {/* Case image */}
                <div className="h-40 w-full rounded-xl overflow-hidden border border-slate-100">
                  <img
                    src={selectedComplaint.imageUrl}
                    alt={selectedComplaint.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Gemini AI recommended action block */}
                <div className="bg-indigo-950 text-indigo-200 rounded-2xl p-4 border border-indigo-900 space-y-3">
                  <div className="flex items-center space-x-1.5 text-white">
                    <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
                    <h5 className="font-display text-xs font-bold uppercase tracking-wide">Gemini Agent Recommended Order</h5>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between border-b border-indigo-900 pb-1.5">
                      <span className="text-indigo-400">Department:</span>
                      <span className="font-semibold text-white">{selectedComplaint.department}</span>
                    </div>
                    <div className="flex justify-between border-b border-indigo-900 pb-1.5">
                      <span className="text-indigo-400">Severity:</span>
                      <span className="font-bold text-white uppercase">{selectedComplaint.severity}</span>
                    </div>
                    <div className="flex justify-between border-b border-indigo-900 pb-1.5">
                      <span className="text-indigo-400">Urgency Multiplier:</span>
                      <span className="font-black text-indigo-300">{selectedComplaint.urgencyScore}/10</span>
                    </div>
                    <div className="flex justify-between pb-1.5">
                      <span className="text-indigo-400">Resolution SLA:</span>
                      <span className="font-bold text-indigo-300">{selectedComplaint.estimatedResolutionTime}</span>
                    </div>
                    <div className="pt-2 border-t border-indigo-900">
                      <span className="text-[10px] text-indigo-400 uppercase font-bold font-mono block">Action directive:</span>
                      <p className="text-[11px] text-white italic mt-1 leading-relaxed">
                        "{selectedComplaint.recommendedAction}"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Status Update Form */}
                <form onSubmit={handleStatusSubmit} className="pt-4 border-t border-slate-100 space-y-3.5">
                  <h4 className="text-xs font-bold text-slate-700 uppercase font-mono">Dispatches Command Order</h4>
                  
                  {/* Status Picker */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase font-mono mb-1">Set Status</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {['Reported', 'Verified', 'In Progress', 'Resolved'].map((st) => (
                        <button
                          type="button"
                          key={st}
                          onClick={() => setNewStatus(st as any)}
                          className={`px-2 py-1.5 text-[10px] font-bold rounded-lg border text-center transition-all cursor-pointer ${
                            newStatus === st
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase font-mono mb-1">Action Notes / Dispatch Directive</label>
                    <textarea
                      required
                      rows={3}
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="E.g. Dispatched roads resurfacing crew. Closed valve to seal water main leak. Case resolved, street sanitized..."
                      className="w-full bg-slate-50 border border-slate-200 text-xs p-2.5 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-hidden"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="w-full bg-slate-900 hover:bg-slate-800 active:scale-98 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center space-x-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isUpdating ? 'Executing order...' : 'Dispatch Action Directive'}</span>
                  </button>

                  {newStatus === 'Resolved' && (
                    <p className="text-[10px] text-emerald-600 font-semibold text-center mt-1 bg-emerald-50 py-1.5 rounded-lg border border-emerald-100">
                      ✔ Resolving this issue awards 100 Civic XP bonus points to {selectedComplaint.reportedBy}!
                    </p>
                  )}
                </form>

              </div>
            ) : (
              <div className="text-center py-24 text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                <FileText className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                <h4 className="font-semibold text-slate-700 text-sm">No Dispatch Workslate Selected</h4>
                <p className="text-slate-400 text-xs max-w-[200px] mx-auto mt-1">Select an incident from the queue to review Gemini recommendations, set status, and deploy repairs.</p>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
