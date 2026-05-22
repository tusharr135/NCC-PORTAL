
import React, { useState } from 'react';
import { Search, Eye, User, FileCheck, UserCheck, Clock, Lock, ShieldCheck, Users, Download, Trash2, CheckCircle2, X, RefreshCw } from 'lucide-react';
import { CadetEnrollment } from '../types';
import { useToast } from '../contexts/ToastContext';
import { sendStatusEmail } from '../lib/emailService';

interface AdminDashboardProps {
  enrollments: CadetEnrollment[];
  onUpdateStatus: (id: string, status: 'approved' | 'rejected' | 'archived' | 'deleted', cadetData?: CadetEnrollment) => void;
  isAuthenticated: boolean;
  onLogin: (password: string) => boolean;
  onRefresh?: () => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ enrollments, onUpdateStatus, isAuthenticated, onLogin, onRefresh }) => {
  const toast = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCadet, setSelectedCadet] = useState<CadetEnrollment | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Send status email using centralized email service
  const sendStatusEmailToUser = async (cadet: CadetEnrollment, status: 'approved' | 'rejected') => {
    try {
      console.log(`📧 Sending ${status} email to:`, cadet.email);
      
      const result = await sendStatusEmail(
        cadet.fullName,
        cadet.email,
        status,
        cadet.regimentalNo
      );

      if (result.success) {
        console.log('✅ Status email sent successfully');
        toast.success(`📧 ${status === 'approved' ? 'Approval' : 'Rejection'} email sent to ${cadet.email}`);
        return true;
      } else {
        console.error('❌ Failed to send status email:', result.error);
        toast.error('Failed to send email notification');
        return false;
      }
    } catch (error: any) {
      console.error('❌ Email send error:', error);
      toast.error('Failed to send email: ' + (error.message || 'Unknown error'));
      return false;
    }
  };

  // Manual refresh function
  const handleRefresh = async () => {
    if (onRefresh) {
      setRefreshing(true);
      try {
        await onRefresh();
        console.log('Admin dashboard refreshed');
      } catch (error) {
        console.error('Error refreshing:', error);
      } finally {
        setRefreshing(false);
      }
    }
  };

  // Update selected cadet when enrollments change
  React.useEffect(() => {
    console.log('📊 AdminDashboard: Enrollments updated, count:', enrollments.length);
    console.log('📊 Status breakdown:', {
      pending: enrollments.filter(e => e.status === 'pending').length,
      approved: enrollments.filter(e => e.status === 'approved').length,
      rejected: enrollments.filter(e => e.status === 'rejected').length,
    });
    
    if (selectedCadet) {
      const updatedCadet = enrollments.find(e => e.id === selectedCadet.id);
      if (updatedCadet) {
        console.log('📊 Selected cadet updated:', updatedCadet.fullName, 'Status:', updatedCadet.status);
        setSelectedCadet(updatedCadet);
      }
    }
  }, [enrollments]);

  // Filter by status and search term
  const filtered = enrollments.filter(e => {
    const matchesSearch = e.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         (e.collegeId && e.collegeId.includes(searchTerm));
    const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Count by status
  const counts = {
    all: enrollments.length,
    pending: enrollments.filter(e => e.status === 'pending').length,
    approved: enrollments.filter(e => e.status === 'approved').length,
    rejected: enrollments.filter(e => e.status === 'rejected').length,
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onLogin(password)) setError(false);
    else setError(true);
  };

  const handlePromote = async (cadet: CadetEnrollment) => {
    if (cadet.status === 'approved') return;
    if (window.confirm(`Confirm verification for ${cadet.fullName}?`)) {
      // Update status first
      onUpdateStatus(cadet.id, 'approved', cadet);
      
      // Send email notification
      toast.info('📧 Sending approval email...');
      await sendStatusEmailToUser(cadet, 'approved');
    }
  };

  const handleReject = async (cadet: CadetEnrollment) => {
    if (window.confirm(`Are you sure you want to reject ${cadet.fullName}?`)) {
      // Update status first
      onUpdateStatus(cadet.id, 'rejected', cadet);
      
      // Send email notification
      toast.info('📧 Sending rejection email...');
      await sendStatusEmailToUser(cadet, 'rejected');
    }
  };

  const downloadCertificate = async (cadet: CadetEnrollment) => {
    try {
      const response = await fetch('/api/generate-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cadetName: cadet.fullName,
          status: cadet.status
        })
      });

      if (!response.ok) throw new Error('Failed to generate certificate');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `NCC_Certificate_${cadet.fullName.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Certificate download error:', err);
      toast.error('Failed to download certificate');
    }
  };

  const downloadFile = (base64Data: string, fileName: string) => {
    if (!base64Data) return;
    const link = document.createElement('a');
    link.href = base64Data;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 p-12 rounded-[3rem] shadow-xl border border-slate-100 dark:border-slate-800 text-center">
          <Lock size={48} className="mx-auto mb-6 text-ncc-navy" />
          <h2 className="text-4xl font-black mb-4 dark:text-white">Unit Login</h2>
          <form onSubmit={handleLoginSubmit} className="space-y-6">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter Admin Password" className="w-full px-6 py-4 rounded-2xl border-4 border-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-white font-bold outline-none focus:border-ncc-navy transition-all" />
            <button type="submit" className="w-full py-5 bg-ncc-navy text-white rounded-2xl font-black text-xl hover:bg-black transition-all">Verify Access</button>
          </form>
          {error && <p className="mt-4 text-ncc-red font-bold">Incorrect credentials.</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <h2 className="text-6xl font-black text-ncc-navy dark:text-white title-font">Unit Records</h2>
        <div className="flex items-center gap-4">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className={`px-6 py-4 rounded-2xl bg-ncc-navy text-white font-bold flex items-center gap-2 hover:bg-black transition-all ${
              refreshing ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            title="Refresh enrollments from database"
          >
            <RefreshCw size={20} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input type="text" placeholder="Search cadets..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-12 pr-6 py-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 focus:border-ncc-navy outline-none w-80 font-bold" />
          </div>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-4">
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-6 py-3 rounded-xl font-bold transition-all ${
            statusFilter === 'all'
              ? 'bg-ncc-navy text-white shadow-lg'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-2 border-slate-100 dark:border-slate-800 hover:border-ncc-navy'
          }`}
        >
          All Records ({counts.all})
        </button>
        <button
          onClick={() => setStatusFilter('pending')}
          className={`px-6 py-3 rounded-xl font-bold transition-all ${
            statusFilter === 'pending'
              ? 'bg-yellow-500 text-white shadow-lg'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-2 border-slate-100 dark:border-slate-800 hover:border-yellow-500'
          }`}
        >
          Pending ({counts.pending})
        </button>
        <button
          onClick={() => setStatusFilter('approved')}
          className={`px-6 py-3 rounded-xl font-bold transition-all ${
            statusFilter === 'approved'
              ? 'bg-green-500 text-white shadow-lg'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-2 border-slate-100 dark:border-slate-800 hover:border-green-500'
          }`}
        >
          Approved ({counts.approved})
        </button>
        <button
          onClick={() => setStatusFilter('rejected')}
          className={`px-6 py-3 rounded-xl font-bold transition-all ${
            statusFilter === 'rejected'
              ? 'bg-red-500 text-white shadow-lg'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-2 border-slate-100 dark:border-slate-800 hover:border-red-500'
          }`}
        >
          Rejected ({counts.rejected})
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-4">
          {filtered.length === 0 ? (
            <p className="py-20 text-center text-slate-400 font-bold italic">No records matching search.</p>
          ) : (
            filtered.map((cadet) => (
              <div 
                key={cadet.id} 
                className={`group bg-white dark:bg-slate-900 p-6 rounded-[2rem] border-2 transition-all cursor-pointer flex items-center justify-between ${selectedCadet?.id === cadet.id ? 'border-ncc-navy ring-4 ring-ncc-navy/10' : 'border-slate-100 dark:border-slate-800 hover:border-ncc-red shadow-sm'}`}
                onClick={() => setSelectedCadet(cadet)}
              >
                <div className="flex items-center space-x-6">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden flex items-center justify-center relative">
                    {cadet.documents.photo ? <img src={cadet.documents.photo} alt={cadet.fullName} className="w-full h-full object-cover" /> : <User size={32} className="text-slate-300" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-black text-2xl dark:text-white">{cadet.fullName}</h4>
                      <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                        cadet.status === 'approved' ? 'bg-green-500 text-white' :
                        cadet.status === 'rejected' ? 'bg-red-500 text-white' :
                        'bg-yellow-500 text-white'
                      }`}>
                        {cadet.status}
                      </span>
                    </div>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{cadet.nccYear} | Roll: {cadet.collegeId || 'N/A'}</p>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-ncc-navy text-white"><Eye size={22} /></div>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-1">
            {selectedCadet ? (
              <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-2xl border border-slate-100 dark:border-slate-800 sticky top-24 max-h-[85vh] overflow-y-auto custom-scrollbar">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-black dark:text-white uppercase tracking-tighter">Cadet Profile</h3>
                  <button onClick={() => setSelectedCadet(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>
                
                <div className="text-center mb-10">
                  <div className="w-40 h-40 bg-slate-50 dark:bg-slate-950 rounded-[3rem] overflow-hidden mx-auto mb-6 border-4 border-white dark:border-slate-800 shadow-2xl relative group">
                    {selectedCadet.documents.photo ? (
                      <img src={selectedCadet.documents.photo} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User size={80} className="text-slate-200" />
                    )}
                    <div className="absolute inset-0 bg-ncc-navy/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <UserCheck size={32} className="text-white" />
                    </div>
                  </div>
                  <h3 className="text-3xl font-black dark:text-white leading-tight">{selectedCadet.fullName}</h3>
                  <div className="mt-2 flex items-center justify-center space-x-2">
                    <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      selectedCadet.status === 'approved' ? 'bg-emerald-500 text-white' : 
                      selectedCadet.status === 'rejected' ? 'bg-ncc-red text-white' : 
                      'bg-amber-500 text-white'
                    }`}>
                      {selectedCadet.status}
                    </span>
                    <span className="text-xs font-bold text-slate-400">{selectedCadet.nccYear}</span>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl space-y-4 border border-slate-100 dark:border-slate-800">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-ncc-navy dark:text-ncc-skyblue mb-2">Personal Information</h4>
                    <DetailItem label="Regimental No" value={selectedCadet.regimentalNo || 'Not Assigned'} />
                    <DetailItem label="Roll Number" value={selectedCadet.collegeId || 'N/A'} />
                    <DetailItem label="Date of Birth" value={selectedCadet.dob} />
                    <DetailItem label="Gender" value={selectedCadet.gender} />
                    <DetailItem label="Blood Group" value={selectedCadet.bloodGroup} />
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl space-y-4 border border-slate-100 dark:border-slate-800">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-ncc-navy dark:text-ncc-skyblue mb-2">Contact Details</h4>
                    <DetailItem label="Phone" value={selectedCadet.phone} />
                    <DetailItem label="Email" value={selectedCadet.email} />
                    <DetailItem label="Aadhaar" value={selectedCadet.aadhaarNumber} />
                    <DetailItem label="Address" value={selectedCadet.address} />
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-ncc-navy dark:text-ncc-skyblue mb-4">Verification Documents</h4>
                    <div className="grid grid-cols-1 gap-3">
                      <DownloadButton label="Aadhaar Card" onClick={() => downloadFile(selectedCadet.documents.aadhaarCard, `aadhaar_${selectedCadet.fullName}.png`)} />
                      <DownloadButton label="Bank Passbook" onClick={() => downloadFile(selectedCadet.documents.passbook, `passbook_${selectedCadet.fullName}.png`)} />
                      <DownloadButton label="College ID" onClick={() => downloadFile(selectedCadet.documents.collegeIdCard, `college_id_${selectedCadet.fullName}.png`)} />
                      <DownloadButton label="10th Marksheet" onClick={() => downloadFile(selectedCadet.documents.certificate10th, `10th_${selectedCadet.fullName}.png`)} />
                      <DownloadButton label="12th Marksheet" onClick={() => downloadFile(selectedCadet.documents.certificate12th, `12th_${selectedCadet.fullName}.png`)} />
                    </div>
                  </div>

                  <div className="pt-6 space-y-4">
                    <button 
                      onClick={() => handlePromote(selectedCadet)} 
                      disabled={selectedCadet.status === 'approved'}
                      className={`w-full py-5 rounded-[2rem] font-black text-xl flex items-center justify-center space-x-3 transition-all shadow-xl ${selectedCadet.status === 'approved' ? 'bg-emerald-500 text-white cursor-default' : 'bg-ncc-navy text-white hover:bg-black hover:shadow-ncc-navy/20'}`}
                    >
                      {selectedCadet.status === 'approved' ? (
                        <>
                          <CheckCircle2 size={24} /> <span>Verified Cadet</span>
                        </>
                      ) : (
                        <>
                          <FileCheck size={24} /> <span>Approve Registration</span>
                        </>
                      )}
                    </button>
                    <button onClick={() => handleReject(selectedCadet)} className="w-full border-4 border-slate-100 dark:border-slate-800 text-slate-400 py-5 rounded-[2rem] font-black text-xl hover:bg-ncc-red hover:text-white hover:border-ncc-red transition-all active:scale-95">
                      Reject Application
                    </button>
                    {selectedCadet.status !== 'pending' && (
                      <button 
                        onClick={() => downloadCertificate(selectedCadet)}
                        className="w-full bg-emerald-500 text-white py-5 rounded-[2rem] font-black text-xl flex items-center justify-center space-x-3 hover:bg-emerald-600 transition-all shadow-lg"
                      >
                        <Download size={24} /> <span>Download Certificate</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
             <div className="bg-slate-50 dark:bg-slate-900/40 p-12 rounded-[3rem] border-4 border-dashed border-slate-100 dark:border-slate-800 text-center min-h-[400px] flex items-center justify-center">
                <p className="text-slate-400 font-black text-xl uppercase tracking-tighter">Select a Record<br />to View Details</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

const DetailItem = ({ label, value }: { label: string, value: string }) => (
  <div className="flex justify-between items-start text-sm border-b dark:border-slate-800 py-2">
    <span className="text-slate-400 font-black uppercase text-[10px] mt-1">{label}</span>
    <span className="font-bold dark:text-white text-right max-w-[70%] break-words">{value}</span>
  </div>
);

const DownloadButton = ({ label, onClick }: { label: string, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className="flex items-center justify-between w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 hover:border-ncc-navy transition-all group"
  >
    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{label}</span>
    <Download size={16} className="text-ncc-navy group-hover:scale-110 transition-transform" />
  </button>
);
