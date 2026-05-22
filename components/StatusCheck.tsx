
import React, { useState } from 'react';
import { Search, ShieldCheck, ArrowLeft, Clock, CheckCircle, XCircle, User, Info } from 'lucide-react';
import { CadetEnrollment } from '../types';

interface StatusCheckProps {
  enrollments: CadetEnrollment[];
  archivedEnrollments: CadetEnrollment[];
  onBack: () => void;
}

export const StatusCheck: React.FC<StatusCheckProps> = ({ enrollments, archivedEnrollments, onBack }) => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<CadetEnrollment | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    // Search in both active and archived lists
    const found = [...enrollments, ...archivedEnrollments].find(
      e => e.email.toLowerCase() === query.toLowerCase() || e.aadhaarNumber === query
    );

    setResult(found || null);
    setHasSearched(true);
  };

  return (
    <div className="max-w-4xl mx-auto py-10 animate-in fade-in slide-in-from-bottom-5 duration-700">
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-[0_50px_150px_rgba(0,0,0,0.1)] overflow-hidden border border-slate-100 dark:border-slate-800">
        
        {/* Header */}
        <div className="bg-ncc-navy p-12 text-white text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent"></div>
          <button 
            onClick={onBack}
            className="absolute top-10 left-10 p-3 rounded-2xl bg-white/10 hover:bg-white/20 transition-all hover:scale-110 active:scale-90 z-10"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="relative z-10">
            <div className="w-20 h-20 bg-white p-2 rounded-2xl mx-auto mb-6 shadow-2xl animate-float">
               <img 
                 src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/NCC_Logo.png/600px-NCC_Logo.png" 
                 alt="NCC Logo" 
                 className="w-full h-full object-contain"
               />
            </div>
            <h2 className="text-5xl font-black title-font mb-4">Check Enrollment Status</h2>
            <p className="text-ncc-skyblue font-black uppercase tracking-[0.4em] text-xs">Verify your application state</p>
          </div>
        </div>

        <div className="p-10 md:p-20">
          <form onSubmit={handleSearch} className="mb-12">
            <div className="relative group transform transition-all focus-within:scale-[1.01]">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-ncc-red" size={24} />
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Registered Email or Aadhaar..."
                className="w-full pl-16 pr-24 py-6 rounded-[2rem] bg-slate-50 dark:bg-slate-950 border-4 border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-ncc-navy shadow-inner font-bold text-lg"
              />
              <button 
                type="submit"
                className="absolute right-4 top-1/2 -translate-y-1/2 px-8 py-3 bg-ncc-navy text-white rounded-2xl font-black hover:bg-black transition-all shadow-lg active:scale-95"
              >
                Track
              </button>
            </div>
            <p className="mt-4 text-center text-slate-400 text-sm font-medium">Search using the credentials provided during registration.</p>
          </form>

          {hasSearched ? (
            result ? (
              <div className="animate-in zoom-in duration-500">
                <StatusResultCard cadet={result} />
              </div>
            ) : (
              <div className="text-center py-20 bg-slate-50 dark:bg-slate-950 rounded-[2.5rem] border-4 border-dashed border-slate-100 dark:border-slate-800 animate-in fade-in duration-500">
                <XCircle size={64} className="mx-auto text-slate-200 mb-6" />
                <h3 className="text-2xl font-black text-slate-400 uppercase tracking-tighter">No Application Found</h3>
                <p className="text-slate-500 mt-2 font-medium">We couldn't find an application matching those details. Please check your spelling or Apply Now.</p>
              </div>
            )
          ) : (
            <div className="grid md:grid-cols-2 gap-8 opacity-60">
               <InfoBox icon={<Clock className="text-amber-500" />} title="Pending Status" text="Your documents are being reviewed by the Battalion Officers." />
               <InfoBox icon={<CheckCircle className="text-emerald-500" />} title="Approved" text="You have been shortlisted and verified for the current session." />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatusResultCard: React.FC<{ cadet: CadetEnrollment }> = ({ cadet }) => {
  const isApproved = cadet.status === 'approved';
  const isRejected = cadet.status === 'rejected';
  const isPending = cadet.status === 'pending' || !cadet.status;

  return (
    <div className="bg-slate-50 dark:bg-slate-950 rounded-[3rem] p-10 md:p-12 border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden relative group">
      <div className={`absolute top-0 left-0 w-full h-4 ${isApproved ? 'bg-emerald-500' : isRejected ? 'bg-ncc-red' : 'bg-amber-500'}`}></div>
      
      <div className="flex flex-col md:flex-row items-center gap-10">
        <div className="w-40 h-40 rounded-[2.5rem] overflow-hidden border-4 border-white dark:border-slate-800 shadow-2xl flex-shrink-0 group-hover:scale-105 transition-transform duration-500">
          {cadet.documents.photo ? (
            <img src={cadet.documents.photo} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <User size={60} />
            </div>
          )}
        </div>

        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">{cadet.fullName}</h3>
              <p className="text-ncc-navy dark:text-ncc-skyblue font-bold uppercase tracking-widest text-xs mt-1">{cadet.nccYear} Application</p>
            </div>
            <div className={`px-6 py-2 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-2 shadow-lg ${
              isApproved ? 'bg-emerald-500 text-white' : 
              isRejected ? 'bg-ncc-red text-white' : 
              'bg-amber-500 text-white'
            }`}>
              {isApproved && <CheckCircle size={18} />}
              {isRejected && <XCircle size={18} />}
              {isPending && <Clock size={18} />}
              {cadet.status.toUpperCase()}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-10 text-xs">
            <Stat label="Applied On" val={new Date(cadet.enrollmentDate).toLocaleDateString()} />
            <Stat label="ID/Roll No" val={cadet.collegeId} />
            <Stat label="Category" val="Army Wing" />
          </div>

          <div className={`p-6 rounded-2xl border-2 ${
            isApproved ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100' : 
            isRejected ? 'bg-red-50 dark:bg-red-950/20 border-red-100' : 
            'bg-amber-50 dark:bg-amber-950/20 border-amber-100'
          }`}>
            <h4 className={`text-sm font-black uppercase tracking-widest mb-2 ${
              isApproved ? 'text-emerald-700' : isRejected ? 'text-ncc-red' : 'text-amber-700'
            }`}>Official Response:</h4>
            <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed italic">
              {isApproved ? "Congratulations! Your application has been verified and you are now part of SD Palghar NCC Unit. Please report to the NCC Office with your original documents for final sign-off." : 
               isRejected ? `Regrettably, your application was declined. Reason: ${cadet.archiveReason || 'Document inconsistency or medical grounds.'}` : 
               "Your application is currently being processed by the unit associate officer. Please check back after 48 hours for an update."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Stat = ({ label, val }: { label: string, val: string }) => (
  <div>
    <p className="text-slate-400 font-black uppercase tracking-widest mb-1">{label}</p>
    <p className="text-lg font-black text-slate-800 dark:text-white">{val}</p>
  </div>
);

const InfoBox = ({ icon, title, text }: { icon: React.ReactNode, title: string, text: string }) => (
  <div className="p-8 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-start space-x-4">
    <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm">{icon}</div>
    <div>
      <h4 className="font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">{title}</h4>
      <p className="text-xs text-slate-500 font-medium leading-relaxed">{text}</p>
    </div>
  </div>
);
