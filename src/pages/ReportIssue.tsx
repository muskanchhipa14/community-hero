import React, { useState, useEffect } from 'react';
import { 
  Camera, MapPin, Sparkles, Send, ArrowLeft, CheckCircle2, AlertCircle, Trash2, HelpCircle
} from 'lucide-react';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { apiService } from '../services/api';
import { uploadImageToStorage } from '../lib/firebase';

interface ReportIssueProps {
  userProfile: UserProfile;
  initialLat?: number | null;
  initialLng?: number | null;
  initialAddress?: string | null;
  onRefresh: () => void;
  onUpdateUserProfile: (profile: UserProfile) => void;
  onNavigateHome: () => void;
}

export default function ReportIssue({
  userProfile,
  initialLat,
  initialLng,
  initialAddress,
  onRefresh,
  onUpdateUserProfile,
  onNavigateHome
}: ReportIssueProps) {
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<string>('Roads & Sidewalks');
  const [description, setDescription] = useState<string>('');
  const [latitude, setLatitude] = useState<string>('');
  const [longitude, setLongitude] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  // Submission Agent Pipeline Status Stepper
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [agentStep, setAgentStep] = useState<number>(0);
  const [completionMessage, setCompletionMessage] = useState<string | null>(null);
  const [apiResult, setApiResult] = useState<any>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Set initial coordinates if passed from map click
  useEffect(() => {
    if (initialLat && initialLng && initialAddress) {
      setLatitude(initialLat.toFixed(6));
      setLongitude(initialLng.toFixed(6));
      setAddress(initialAddress);
    } else {
      // Set a standard Jaipur mock default location if nothing selected
      setLatitude('26.912400');
      setLongitude('75.787300');
      setAddress('Panch Batti, M.I. Road, Jaipur, Rajasthan 302001');
    }
  }, [initialLat, initialLng, initialAddress]);

  // Hackathon Preset Images
  const PRESET_IMAGES = [
    {
      name: 'Deep Asphalt Pothole',
      category: 'Roads & Sidewalks',
      url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
      description: 'Deep road cavity with exposed rebar, disrupting heavy avenue traffic flow.'
    },
    {
      name: 'Burst Water Main',
      category: 'Water & Sanitation',
      url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600',
      description: 'Major leak from a subterranean municipal junction, street flooding.'
    },
    {
      name: 'Dead Streetlight',
      category: 'Public Utilities',
      url: 'https://images.unsplash.com/photo-1509024644558-2f56ce76c490?auto=format&fit=crop&q=80&w=600',
      description: 'Dead streetlight fixture on a busy children crosswalk intersection.'
    },
    {
      name: 'Illegal Alley Dumping',
      category: 'Garbage & Sanitation',
      url: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600',
      description: 'Large commercial sofa and garbage waste dumped illegally in park alley.'
    }
  ];

  // Auto detect mock GPS location
  const handleGPSDetect = () => {
    // Jaipur lat range: 26.83 to 26.95, lng range: 75.75 to 75.85
    const lat = 26.83 + Math.random() * 0.12;
    const lng = 75.75 + Math.random() * 0.10;
    setLatitude(lat.toFixed(6));
    setLongitude(lng.toFixed(6));
    
    const block = Math.floor(100 + Math.random() * 800);
    const streets = ['M.I. Road', 'Tonk Road', 'Janpath (C-Scheme)', 'Gaurav Tower Marg (Malviya Nagar)', 'Hawa Mahal Road'];
    const selectedStreet = streets[Math.floor(Math.random() * streets.length)];
    setAddress(`Sector ${block}, ${selectedStreet}, Jaipur, Rajasthan`);
  };

  // Handle local file upload & base64 convert
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Submit report to server API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !latitude || !longitude || !address) {
      showToast('Please fill out all required fields', 'error');
      return;
    }

    setIsSubmitting(true);
    setAgentStep(0);

    // Multi-step agent pipeline simulation speeds for UI
    const stepsIntervals = [1200, 2000, 1800, 1500, 1000];
    
    const triggerNextStep = (stepIdx: number) => {
      if (stepIdx < stepsIntervals.length) {
        setTimeout(() => {
          setAgentStep(stepIdx + 1);
          triggerNextStep(stepIdx + 1);
        }, stepsIntervals[stepIdx]);
      }
    };
    
    // Start step progression visualizer
    triggerNextStep(0);

    try {
      let finalImageUrl = imagePreview;

      // Real Firebase Storage upload if custom image selected!
      if (selectedFile) {
        try {
          finalImageUrl = await uploadImageToStorage(selectedFile);
        } catch (uploadErr) {
          console.error('[Upload warning]: Firebase Storage upload failed, falling back to base64 preview:', uploadErr);
        }
      }

      // Submit via API service layer
      const result = await apiService.reportComplaint({
        title,
        description,
        category,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address,
        reportedBy: userProfile.name,
        reportedByEmail: userProfile.email,
        image: finalImageUrl
      });

      setApiResult(result);
      
      // Let the UI finish stepping
      setAgentStep(5);
      onRefresh();
      onUpdateUserProfile(result.userProfile);
      setCompletionMessage(result.message);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Failed to submit report. Ensure backend server is responsive.', 'error');
      setIsSubmitting(false);
    }
  };

  const agentStepsLabels = [
    'Compressing inspection image and encoding telemetry...',
    'Invoking Gemini Vision Agent to inspect damage, severity & routing department...',
    'Invoking Duplicate Detection Agent - scanning 300m geographic radius...',
    'Executing Priority Score agent using urgency weights and report density...',
    'Sealing audit trail, updating municipal ledger, and dispatching Civic XP points...'
  ];

  if (completionMessage && apiResult) {
    const { complaint, merged } = apiResult;
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl text-center space-y-6">
          <div className="mx-auto h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shadow-md">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Report Successfully Logged!</h2>
            <p className="text-sm text-slate-500 mt-2">The Community Hero multi-agent system has completed the municipal assessment.</p>
          </div>

          {/* AI Decision Panel */}
          <div className="bg-indigo-50/50 rounded-2xl border border-indigo-100 p-5 text-left space-y-4">
            <div className="flex items-center space-x-1.5 text-indigo-900">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              <h4 className="font-display text-sm font-bold uppercase tracking-tight">AI Agent Audit Summary</h4>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Duplicate Match:</span>
                <span className="font-bold text-slate-800">{merged ? 'DETECTED & CONSOLIDATED' : 'UNIQUE ISSUE'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned Department:</span>
                <span className="font-semibold text-slate-800">{complaint.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Severity Assessment:</span>
                <span className={`font-bold uppercase ${
                  complaint.severity === 'Critical' ? 'text-rose-600' :
                  complaint.severity === 'High' ? 'text-orange-600' : 'text-amber-600'
                }`}>{complaint.severity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Priority Score Index:</span>
                <span className="font-black text-indigo-600">{complaint.priorityScore} / 100</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Urgency Level:</span>
                <span className="font-bold text-slate-800">{complaint.urgencyScore} / 10</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Est. Resolution Time:</span>
                <span className="font-mono text-indigo-600 font-bold">{complaint.estimatedResolutionTime}</span>
              </div>
              <div className="pt-2.5 border-t border-indigo-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Recommended Action Directive:</span>
                <p className="text-[11px] text-slate-600 italic mt-1 font-medium">
                  "{complaint.recommendedAction}"
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-800 font-semibold leading-relaxed">
            {completionMessage}
          </div>

          <div className="flex items-center justify-center space-x-3">
            <button
              onClick={() => {
                setTitle('');
                setDescription('');
                setImagePreview(null);
                setCompletionMessage(null);
                setApiResult(null);
                setIsSubmitting(false);
              }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
            >
              Report Another Issue
            </button>
            <button
              onClick={onNavigateHome}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-md cursor-pointer"
            >
              Go to Community Feed
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 relative">
      
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center space-x-2 p-4 rounded-xl border text-xs font-semibold shadow-xl transition-all ${
          toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          <AlertCircle className="h-4 w-4" />
          <span>{toast.message}</span>
        </div>
      )}
      
      {/* Loading overlay for the agent pipeline */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="max-w-md w-full bg-slate-900 rounded-3xl border border-slate-800 p-8 text-center space-y-6 text-white shadow-2xl">
            
            {/* Spinning Radar Loader */}
            <div className="relative mx-auto h-24 w-24">
              <div className="absolute inset-0 rounded-full border-4 border-indigo-500/10" />
              <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
              <div className="absolute inset-3 rounded-full border-2 border-emerald-500/20" />
              <div className="absolute inset-3 rounded-full border-2 border-emerald-500 border-b-transparent animate-spin-slow" />
              <div className="absolute inset-0 flex items-center justify-center text-indigo-400">
                <Sparkles className="h-8 w-8 animate-pulse" />
              </div>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold tracking-tight">AI Coprocessor Agent Processing</h3>
              <p className="text-xs text-slate-400 mt-1">Orchestrating municipal agents to file and verify report.</p>
            </div>

            {/* Stepper progress */}
            <div className="space-y-4 text-left">
              {agentStepsLabels.map((lbl, idx) => {
                const isCompleted = agentStep > idx;
                const isActive = agentStep === idx;
                
                return (
                  <div 
                    key={idx} 
                    className={`flex items-start space-x-3 text-xs transition-opacity duration-300 ${
                      isCompleted ? 'text-slate-400' : isActive ? 'text-indigo-400 font-bold' : 'text-slate-600 opacity-40'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {isCompleted ? (
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                      ) : (
                        <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center font-mono text-[9px] ${
                          isActive ? 'border-indigo-500 text-indigo-400 animate-pulse' : 'border-slate-700'
                        }`}>
                          {idx + 1}
                        </div>
                      )}
                    </div>
                    <span className="leading-relaxed">{lbl}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center space-x-3 mb-6">
        <button
          onClick={onNavigateHome}
          className="p-2 bg-white rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer hover:bg-slate-50 transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-black text-slate-900">File Local Issue Report</h1>
          <p className="text-xs text-slate-500">Provide photos and description. Gemini agents will categorize, route, and rate priority.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* FORM SIDE (7 Cols) */}
        <form onSubmit={handleSubmit} className="md:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          
          {/* Category Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase font-mono mb-1.5">Problem Category</label>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_IMAGES.map((preset) => (
                <button
                  type="button"
                  key={preset.name}
                  onClick={() => {
                    setCategory(preset.category);
                    setTitle(`Damaged / Broken ${preset.name}`);
                  }}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border text-center transition-all cursor-pointer ${
                    category === preset.category
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {preset.category}
                </button>
              ))}
            </div>
          </div>

          {/* Issue Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase font-mono mb-1">Issue Headline</label>
            <input
              type="text"
              required
              placeholder="E.g., Large pothole in front of supermarket"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl text-sm p-3 focus:bg-white focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase font-mono mb-1">Citizen Statement / Details</label>
            <textarea
              required
              rows={4}
              placeholder="Describe the issue in detail. State when you first saw it, potential dangers to pedestrian or vehicular traffic, and specific location landmarks..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl text-sm p-3 focus:bg-white focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          {/* Geo Location section */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase font-mono">Location Coordinates</span>
              <button
                type="button"
                onClick={handleGPSDetect}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Simulate GPS Detect</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase font-mono mb-1">Latitude</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg text-xs p-2 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase font-mono mb-1">Longitude</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg text-xs p-2 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase font-mono mb-1">Civic Street Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="E.g. 520 Valencia St, San Francisco, CA"
                className="w-full bg-white border border-slate-200 rounded-lg text-xs p-2 focus:outline-hidden"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-98 transition-all text-white font-bold text-sm py-3 rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-indigo-100 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>Dispatch to Gemini Agent Pipeline</span>
          </button>

        </form>

        {/* IMAGE SIDE (5 Cols) */}
        <div className="md:col-span-5 space-y-6">
          
          {/* Custom Upload Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h3 className="text-xs font-bold text-slate-700 uppercase font-mono mb-3">Report Evidence Photo</h3>
            
            {imagePreview ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-100">
                <img
                  src={imagePreview}
                  alt="Evidence upload"
                  className="w-full h-48 object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null);
                    setSelectedFile(null);
                  }}
                  className="absolute bottom-2 right-2 bg-slate-900/80 hover:bg-slate-900 text-white p-2 rounded-xl transition-all"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-200 rounded-xl py-12 px-4 text-center hover:bg-slate-50 transition-all cursor-pointer relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <Camera className="h-10 w-10 text-slate-400 mx-auto mb-2" />
                <span className="block text-xs font-semibold text-slate-700">Upload Image File</span>
                <span className="block text-[10px] text-slate-400 mt-1">Supports JPEG, PNG up to 10MB</span>
              </div>
            )}
          </div>

          {/* Hackathon Preset Image Quick Pick */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase font-mono">Demo Visual Assets</h4>
              <p className="text-[10px] text-slate-400 leading-tight">No camera? Click one of our mock active emergency pictures below to auto-populate the photo evidence and category instantly.</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {PRESET_IMAGES.map((preset) => (
                <button
                  type="button"
                  key={preset.name}
                  onClick={() => {
                    setImagePreview(preset.url);
                    setSelectedFile(null); // Clear selected custom file so it uses preset url directly
                    setCategory(preset.category);
                    setTitle(`${preset.name} reported`);
                    setDescription(preset.description);
                    // Add mock coordinate deviations
                    const offsetLat = (Math.random() - 0.5) * 0.01;
                    const offsetLng = (Math.random() - 0.5) * 0.01;
                    setLatitude((37.774900 + offsetLat).toFixed(6));
                    setLongitude((-122.419400 + offsetLng).toFixed(6));
                  }}
                  className="group relative rounded-xl overflow-hidden h-24 border border-slate-200 text-left cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <img
                    src={preset.url}
                    alt={preset.name}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-slate-950/50 flex flex-col justify-end p-2 text-white">
                    <span className="text-[9px] font-mono tracking-widest uppercase text-indigo-300 leading-none">{preset.category}</span>
                    <span className="text-[10px] font-bold line-clamp-1 mt-0.5">{preset.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Agentic pipeline explanation */}
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 flex items-start space-x-2.5">
            <Sparkles className="h-4.5 w-4.5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-[11px] font-bold text-indigo-900 uppercase font-mono">AI Agentic Assessor</h5>
              <p className="text-[10px] text-indigo-700 leading-normal mt-0.5">
                Our backend runs a pipelined agent structure. Photos are processed by Gemini's vision model to evaluate material severities and assign departments. Nearby coordinates are run through deduplication models.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
