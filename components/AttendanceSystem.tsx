
import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Save, Download, UserCheck, UserX, Lock, ShieldCheck, FileSpreadsheet, ClipboardCheck, UserPlus, History as HistoryIcon, Users, Trash2, Filter, ChevronRight, X, Search, FileText, CheckCircle2 } from 'lucide-react';
import { CadetEnrollment, AttendanceRecord } from '../types';

interface AttendanceSystemProps {
  enrollments: CadetEnrollment[];
  attendanceLogs: AttendanceRecord[];
  onSave: (records: AttendanceRecord[]) => void;
  isAuthenticated: boolean;
  onLogin: (password: string) => boolean;
}

type YearFilter = 'All' | '1st Year' | '2nd Year' | '3rd Year';

export const AttendanceSystem: React.FC<AttendanceSystemProps> = ({ enrollments, attendanceLogs, onSave, isAuthenticated, onLogin }) => {
  const [activeTab, setActiveTab] = useState<'muster' | 'history' | 'manage'>('muster');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'Present' | 'Absent'>>({});
  const [yearFilter, setYearFilter] = useState<YearFilter>('All');
  
  const [tempCadets, setTempCadets] = useState<{id: string, name: string, regNo: string, year: string}[]>([]);
  const [newCadet, setNewCadet] = useState({ name: '', regNo: '', year: '1st Year' });
  
  const [viewingDetailsDate, setViewingDetailsDate] = useState<string | null>(null);
  const [detailsSearchTerm, setDetailsSearchTerm] = useState('');

  // Load existing attendance for selected date when date changes
  useEffect(() => {
    const existingLogs = attendanceLogs.filter(log => log.date === selectedDate);
    const newMap: Record<string, 'Present' | 'Absent'> = {};
    existingLogs.forEach(log => {
      newMap[log.cadetId] = log.status;
    });
    setAttendanceMap(newMap);
  }, [selectedDate, attendanceLogs]);

  const musterRollRaw = [
    ...enrollments.map(e => ({ id: e.id, name: e.fullName, regNo: e.regimentalNo || e.collegeId, year: e.nccYear })),
    ...tempCadets
  ];

  const filteredMusterRoll = musterRollRaw.filter(c => 
    yearFilter === 'All' || c.year === yearFilter
  );

  // Statistics calculation for the current muster view
  const stats = {
    total: filteredMusterRoll.length,
    present: filteredMusterRoll.filter(c => attendanceMap[c.id] === 'Present').length,
    absent: filteredMusterRoll.filter(c => attendanceMap[c.id] === 'Absent').length,
    unmarked: filteredMusterRoll.filter(c => !attendanceMap[c.id]).length
  };

  const handleToggle = (cadetId: string, status: 'Present' | 'Absent') => {
    setAttendanceMap(prev => ({ ...prev, [cadetId]: status }));
  };

  const handleSave = () => {
    if (musterRollRaw.length === 0) {
      alert("No cadets in the muster roll. Please add cadets first.");
      return;
    }

    const records: AttendanceRecord[] = musterRollRaw.map(cadet => ({
      date: selectedDate,
      cadetId: cadet.id,
      fullName: cadet.name,
      regimentalNo: cadet.regNo,
      nccYear: cadet.year, 
      status: attendanceMap[cadet.id] || 'Absent'
    }));

    onSave(records);
    setActiveTab('history');
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCadet.name || !newCadet.regNo) return;
    const id = `temp-${Date.now()}`;
    setTempCadets([...tempCadets, { id, ...newCadet }]);
    setNewCadet({ name: '', regNo: '', year: '1st Year' });
  };

  const exportDailyExcel = (date: string) => {
    const dailyLogs = attendanceLogs.filter(log => log.date === date);
    if (dailyLogs.length === 0) {
      alert("No records found for this date.");
      return;
    }

    const years = ['1st Year', '2nd Year', '3rd Year'];
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Grouping entries by year with distinct headers for each year
    years.forEach(year => {
      const yearLogs = dailyLogs.filter(l => l.nccYear === year);
      
      // Header for the specific year section
      csvContent += `\n--- ${year.toUpperCase()} CADETS ---\n`;
      csvContent += "Date,Regimental No,Full Name,Year,Status\n";
      
      if (yearLogs.length > 0) {
        yearLogs.forEach(log => {
          csvContent += `"${log.date}","${log.regimentalNo}","${log.fullName}","${log.nccYear}","${log.status}"\n`;
        });
      } else {
        csvContent += "No entries for this year group on this date.\n";
      }
    });

    // Add Year-wise summary at bottom
    csvContent += "\n--- SUMMARY TABLE ---\nYear,Present,Total,Percentage\n";
    years.forEach(y => {
      const yearLogs = dailyLogs.filter(l => l.nccYear === y);
      const present = yearLogs.filter(l => l.status === 'Present').length;
      const total = yearLogs.length;
      const percentage = total > 0 ? ((present/total) * 100).toFixed(1) + "%" : "0%";
      csvContent += `"${y}","${present}","${total}","${percentage}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `NCC_Attendance_${date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onLogin(password)) {
      setError(false);
    } else {
      setError(true);
    }
  };

  // Helper for history details view
  const detailedLogs = viewingDetailsDate 
    ? attendanceLogs.filter(l => l.date === viewingDetailsDate && 
        (l.fullName.toLowerCase().includes(detailsSearchTerm.toLowerCase()) || 
         l.regimentalNo.toLowerCase().includes(detailsSearchTerm.toLowerCase())))
    : [];

  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center animate-in fade-in duration-700">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 p-12 rounded-[3rem] shadow-[0_50px_100px_rgba(0,0,0,0.1)] border border-slate-100 dark:border-slate-800 text-center transform transition-transform hover:scale-[1.01]">
          <div className="w-24 h-24 bg-ncc-navy/10 dark:bg-ncc-navy/20 text-ncc-navy dark:text-ncc-skyblue rounded-[2rem] flex items-center justify-center mx-auto mb-8 animate-pulse-subtle">
            <Lock size={48} />
          </div>
          <h2 className="text-4xl font-black mb-4 dark:text-white">Access Locked</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-10 font-medium">Daily muster records are restricted to unit commanders.</p>
          <form onSubmit={handleLoginSubmit} className="space-y-6 text-left">
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Admin Password"
              className={`w-full px-6 py-4 rounded-2xl border-4 ${error ? 'border-red-500 animate-bounce' : 'border-slate-100 dark:border-slate-800'} dark:bg-slate-950 dark:text-white outline-none focus:border-ncc-navy transition-all`}
            />
            <button type="submit" className="w-full py-5 bg-ncc-navy text-white rounded-2xl font-black text-xl hover:bg-black transition-all shadow-xl hover:shadow-ncc-navy/20 active:scale-95">Verify Access</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 stagger-entry">
        <div>
          <h2 className="text-5xl font-black text-ncc-navy dark:text-white tracking-tighter shimmer-text">Muster Management</h2>
          <p className="text-slate-500 font-medium animate-in fade-in slide-in-from-left duration-1000 delay-150">SD Palghar Unit | 3 Maharashtra Battalion</p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl flex-wrap shadow-inner animate-in fade-in slide-in-from-right duration-1000">
          <TabButton active={activeTab === 'muster'} onClick={() => setActiveTab('muster')} icon={<ClipboardCheck size={18}/>} label="Take Attendance" />
          <TabButton active={activeTab === 'manage'} onClick={() => setActiveTab('manage')} icon={<Users size={18}/>} label="Manage Roll" />
          <TabButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<HistoryIcon size={18}/>} label="History" />
        </div>
      </div>

      <div className="transition-all duration-500 transform">
      {activeTab === 'muster' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-700">
          <div className="grid lg:grid-cols-4 gap-6">
             <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800 hover:shadow-2xl transition-shadow duration-500">
               <p className="text-[10px] font-black uppercase text-slate-400 mb-2">Select Date</p>
               <div className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 focus-within:ring-2 ring-ncc-navy/20 transition-all">
                  <CalendarIcon className="text-ncc-red animate-pulse" size={20} />
                  <input 
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    onClick={(e) => {
                      try {
                        (e.currentTarget as any).showPicker();
                      } catch (err) {
                        // Fallback
                      }
                    }}
                    className="bg-transparent font-black text-lg text-slate-900 dark:text-white outline-none w-full cursor-pointer"
                  />
               </div>
             </div>

             <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800 hover:shadow-2xl transition-all duration-500">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    {(['All', '1st Year', '2nd Year', '3rd Year'] as YearFilter[]).map(year => (
                      <button 
                        key={year}
                        onClick={() => setYearFilter(year)}
                        className={`px-6 py-2 rounded-xl font-black text-xs transition-all transform active:scale-95 ${yearFilter === year ? 'bg-ncc-navy text-white shadow-lg' : 'bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-ncc-navy hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={handleSave}
                    className="px-8 py-4 bg-ncc-navy text-white rounded-2xl font-black flex items-center space-x-2 hover:bg-black transition-all shadow-xl shadow-ncc-navy/20 hover:-translate-y-1 active:scale-95"
                  >
                    <Save size={20} className="group-hover:animate-bounce" />
                    <span>Save {selectedDate} Muster</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-8">
                  <StatMini label={`${yearFilter} Total`} val={stats.total} color="text-ncc-navy" />
                  <StatMini label={`${yearFilter} Present`} val={stats.present} color="text-emerald-500" />
                  <StatMini label={`${yearFilter} Absent`} val={stats.absent + stats.unmarked} color="text-ncc-red" />
                </div>
             </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in duration-1000">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800">
                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Regimental No / ID</th>
                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Name</th>
                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Year</th>
                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Mark Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredMusterRoll.map((cadet, idx) => (
                    <tr 
                      key={cadet.id} 
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 group transition-colors animate-in fade-in slide-in-from-left-4"
                      style={{ animationDelay: `${idx * 40}ms`, animationFillMode: 'forwards' }}
                    >
                      <td className="px-8 py-5 font-black text-ncc-navy dark:text-ncc-skyblue group-hover:translate-x-1 transition-transform">{cadet.regNo}</td>
                      <td className="px-8 py-5 font-bold dark:text-white">{cadet.name}</td>
                      <td className="px-8 py-5"><span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-[10px] font-black uppercase shadow-sm">{cadet.year}</span></td>
                      <td className="px-8 py-5">
                        <div className="flex items-center justify-center space-x-4">
                          <StatusBtn active={attendanceMap[cadet.id] === 'Present'} onClick={() => handleToggle(cadet.id, 'Present')} status="P" color="bg-emerald-500" />
                          <StatusBtn active={attendanceMap[cadet.id] === 'Absent'} onClick={() => handleToggle(cadet.id, 'Absent')} status="A" color="bg-ncc-red" />
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredMusterRoll.length === 0 && (
                    <tr className="animate-in fade-in duration-700">
                      <td colSpan={4} className="py-24 text-center text-slate-400 font-bold italic">
                        <Users size={48} className="mx-auto mb-4 opacity-10" />
                        No cadets found for {yearFilter}. Go to 'Manage Roll' to add names or select another filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'manage' && (
        <div className="grid lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-5 duration-700">
          <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl h-fit hover:shadow-2xl transition-all duration-500">
            <h3 className="text-2xl font-black mb-6 dark:text-white flex items-center gap-2">
              <UserPlus className="text-ncc-red animate-pulse" />
              <span>Quick Add Cadet</span>
            </h3>
            <form onSubmit={handleQuickAdd} className="space-y-6">
              <div className="space-y-2 group">
                <label className="text-[10px] font-black uppercase text-slate-400 group-focus-within:text-ncc-navy transition-colors">Regimental Number / ID</label>
                <input 
                  type="text" 
                  value={newCadet.regNo}
                  onChange={(e) => setNewCadet({...newCadet, regNo: e.target.value})}
                  placeholder="e.g. MAH/SD/24/..."
                  className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-100 dark:border-slate-800 dark:text-white outline-none focus:border-ncc-navy font-bold transition-all shadow-sm"
                />
              </div>
              <div className="space-y-2 group">
                <label className="text-[10px] font-black uppercase text-slate-400 group-focus-within:text-ncc-navy transition-colors">Full Name</label>
                <input 
                  type="text" 
                  value={newCadet.name}
                  onChange={(e) => setNewCadet({...newCadet, name: e.target.value})}
                  placeholder="Enter cadet name..."
                  className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-100 dark:border-slate-800 dark:text-white outline-none focus:border-ncc-navy font-bold transition-all shadow-sm"
                />
              </div>
              <div className="space-y-2 group">
                <label className="text-[10px] font-black uppercase text-slate-400 group-focus-within:text-ncc-navy transition-colors">NCC Year</label>
                <select 
                   value={newCadet.year}
                   onChange={(e) => setNewCadet({...newCadet, year: e.target.value})}
                   className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-100 dark:border-slate-800 dark:text-white outline-none focus:border-ncc-navy font-bold transition-all shadow-sm cursor-pointer"
                >
                   <option value="1st Year">1st Year</option>
                   <option value="2nd Year">2nd Year</option>
                   <option value="3rd Year">3rd Year</option>
                </select>
              </div>
              <button type="submit" className="w-full py-4 bg-ncc-red text-white rounded-xl font-black shadow-lg hover:bg-red-700 transition-all transform hover:-translate-y-1 active:scale-95">Add to Muster Roll</button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden hover:shadow-2xl transition-all duration-500">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/20">
              <div>
                <h3 className="text-2xl font-black dark:text-white tracking-tight">Active Muster Roll</h3>
                <p className="text-slate-400 font-medium">Total: {musterRollRaw.length} Cadets</p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-700 rounded-xl shadow-sm">
                <Filter size={24} className="text-ncc-navy dark:text-ncc-skyblue" />
              </div>
            </div>
            <div className="max-h-[500px] overflow-y-auto custom-scrollbar p-2">
              <table className="w-full text-left">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {musterRollRaw.map((cadet, idx) => (
                    <tr 
                      key={cadet.id} 
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 group transition-all animate-in fade-in slide-in-from-left-2"
                      style={{ animationDelay: `${idx * 20}ms` }}
                    >
                      <td className="px-8 py-5 font-black text-slate-400 group-hover:text-ncc-navy transition-colors">{cadet.regNo}</td>
                      <td className="px-8 py-5 font-bold dark:text-white">{cadet.name}</td>
                      <td className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">{cadet.year}</td>
                      <td className="px-8 py-5 text-right">
                        {cadet.id.startsWith('temp-') && (
                          <button 
                            onClick={() => setTempCadets(tempCadets.filter(tc => tc.id !== cadet.id))}
                            className="p-2.5 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all transform active:scale-75"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-700">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 stagger-entry">
            {Array.from(new Set<string>(attendanceLogs.map(l => l.date))).sort().reverse().map((date: string, idx) => {
              const logs = attendanceLogs.filter(l => l.date === date);
              const present = logs.filter(l => l.status === 'Present').length;
              
              const years = ['1st Year', '2nd Year', '3rd Year'];
              const yearStats = years.map(y => {
                const yearLogs = logs.filter(l => l.nccYear === y);
                return {
                  label: y,
                  present: yearLogs.filter(l => l.status === 'Present').length,
                  total: yearLogs.length
                };
              });

              return (
                <div 
                  key={date} 
                  className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-xl border border-slate-100 dark:border-slate-800 group hover:border-ncc-navy hover:shadow-[0_20px_60px_rgba(0,0,128,0.1)] transition-all duration-500 overflow-hidden flex flex-col transform hover:-translate-y-2"
                >
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center space-x-3">
                        <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl group-hover:bg-ncc-navy group-hover:text-white transition-all duration-500 shadow-sm">
                          <CalendarIcon size={20} className="animate-pulse-subtle" />
                        </div>
                        <h4 className="text-2xl font-black dark:text-white tracking-tight">{date}</h4>
                    </div>
                    <button 
                      onClick={() => exportDailyExcel(date)}
                      className="p-3.5 bg-emerald-500 text-white rounded-2xl shadow-lg hover:scale-110 active:scale-95 transition-all transform hover:rotate-6"
                      title="Download Grouped Excel Report"
                    >
                      <FileSpreadsheet size={20} />
                    </button>
                  </div>
                  
                  <div className="space-y-3 mb-8 flex-grow">
                    {yearStats.map(ys => (
                        <div key={ys.label} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 hover:border-ncc-navy/30 transition-colors shadow-sm group/ys">
                           <span className="text-[10px] font-black uppercase text-slate-400 group-hover/ys:text-ncc-navy transition-colors">{ys.label}</span>
                           <div className="flex items-center space-x-2">
                                <span className={`font-black text-lg ${ys.present === ys.total && ys.total > 0 ? 'text-emerald-500' : 'text-slate-900 dark:text-white'}`}>{ys.present}</span>
                                <span className="text-slate-300">/</span>
                                <span className="font-bold text-slate-400">{ys.total}</span>
                           </div>
                        </div>
                    ))}
                  </div>

                  <div className="flex space-x-4 mb-6">
                    <div className="text-center bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 flex-1 shadow-sm hover:bg-emerald-100 transition-colors">
                      <p className="text-[10px] font-black uppercase text-emerald-600 mb-1">Present</p>
                      <p className="text-2xl font-black text-emerald-600">{present}</p>
                    </div>
                    <div className="text-center bg-red-50 dark:bg-red-950/30 px-4 py-3 rounded-2xl border border-red-100 dark:border-red-900/30 flex-1 shadow-sm hover:bg-red-100 transition-colors">
                      <p className="text-[10px] font-black uppercase text-ncc-red mb-1">Absent</p>
                      <p className="text-2xl font-black text-ncc-red">{logs.length - present}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-auto">
                    <button 
                      onClick={() => setViewingDetailsDate(date)}
                      className="py-4 bg-slate-900 text-white rounded-[1.5rem] font-black text-xs hover:bg-black transition-all flex items-center justify-center space-x-2 shadow-lg hover:shadow-black/20 active:scale-95"
                    >
                      <FileText size={16} />
                      <span>Roster</span>
                    </button>
                    <button 
                      onClick={() => {
                          setSelectedDate(date);
                          setActiveTab('muster');
                      }}
                      className="py-4 bg-slate-100 dark:bg-slate-800 rounded-[1.5rem] font-black text-xs text-slate-500 hover:bg-ncc-navy hover:text-white transition-all flex items-center justify-center space-x-2 shadow-sm active:scale-95"
                    >
                      <span>Edit</span>
                      <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              );
            })}
            {attendanceLogs.length === 0 && (
              <div className="col-span-full py-24 bg-white dark:bg-slate-900 rounded-[3rem] text-center border-4 border-dashed border-slate-100 dark:border-slate-800 animate-in zoom-in duration-1000">
                <HistoryIcon size={80} className="mx-auto text-slate-200 mb-6 opacity-20" />
                <p className="text-slate-400 font-black text-2xl tracking-tighter">No attendance history found.</p>
                <p className="text-slate-300 font-medium mt-2">Historical logs will appear here after your first muster save.</p>
              </div>
            )}
          </div>
        </div>
      )}
      </div>

      {/* History Detail Modal */}
      {viewingDetailsDate && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 overflow-hidden">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setViewingDetailsDate(null)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-4xl rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 max-h-[90vh] flex flex-col border border-white/10">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-ncc-navy text-white relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black tracking-tighter">Detailed Roster: {viewingDetailsDate}</h3>
                <p className="text-ncc-skyblue font-bold uppercase tracking-widest text-xs mt-1 opacity-80">Year-wise presence of every cadet</p>
              </div>
              <button 
                onClick={() => setViewingDetailsDate(null)}
                className="relative z-10 p-3 rounded-2xl bg-white/10 hover:bg-ncc-red hover:rotate-90 transition-all duration-300 shadow-xl"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search by name or regimental number..." 
                  value={detailsSearchTerm}
                  onChange={(e) => setDetailsSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white outline-none focus:border-ncc-navy font-bold transition-all shadow-sm"
                />
              </div>
              <button 
                onClick={() => exportDailyExcel(viewingDetailsDate)}
                className="p-4 bg-emerald-500 text-white rounded-2xl flex items-center justify-center gap-2 font-black shadow-lg hover:bg-emerald-600 transition-all transform hover:-translate-y-1 active:scale-95"
              >
                <FileSpreadsheet size={20} />
                <span className="hidden sm:inline">Export Excel</span>
              </button>
            </div>

            <div className="flex-grow overflow-y-auto custom-scrollbar p-8 pt-4 stagger-entry">
              {['1st Year', '2nd Year', '3rd Year'].map((year, yIdx) => {
                const yearLogs = detailedLogs.filter(l => l.nccYear === year);
                if (yearLogs.length === 0 && !detailsSearchTerm) return null;
                
                return (
                  <div key={year} className="mb-12 last:mb-0 animate-in fade-in slide-in-from-left-4 duration-700" style={{ animationDelay: `${yIdx * 100}ms` }}>
                    <div className="flex items-center gap-4 mb-6 border-b-2 border-slate-100 dark:border-slate-800 pb-3">
                      <h4 className="text-2xl font-black text-ncc-navy dark:text-ncc-skyblue tracking-tight uppercase">{year}</h4>
                      <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 px-4 py-1.5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                        <Users size={14} className="text-slate-400" />
                        <span className="text-xs font-black text-slate-500">
                          {yearLogs.filter(l => l.status === 'Present').length} / {yearLogs.length}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid sm:grid-cols-2 gap-4">
                      {yearLogs.map((log, idx) => (
                        <div 
                          key={log.cadetId} 
                          className={`p-5 rounded-[1.8rem] border-2 flex items-center justify-between transition-all transform hover:scale-[1.02] hover:shadow-lg animate-in fade-in pop-in duration-500 ${log.status === 'Present' ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30' : 'bg-red-50/60 dark:bg-red-950/20 border-red-100 dark:border-red-900/30'}`}
                          style={{ animationDelay: `${idx * 30}ms` }}
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs ${log.status === 'Present' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                              {idx + 1}
                            </div>
                            <div>
                              <p className="font-black text-lg text-slate-900 dark:text-white leading-tight">{log.fullName}</p>
                              <p className="text-[10px] font-black uppercase text-slate-400 mt-1 tracking-widest">{log.regimentalNo}</p>
                            </div>
                          </div>
                          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm ${log.status === 'Present' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                            {log.status === 'Present' ? <CheckCircle2 size={12} /> : <UserX size={12} />}
                            {log.status}
                          </div>
                        </div>
                      ))}
                      {yearLogs.length === 0 && detailsSearchTerm && (
                        <p className="text-slate-400 font-bold italic text-sm animate-in fade-in">No matches found in {year} group.</p>
                      )}
                    </div>
                  </div>
                );
              })}
              {detailedLogs.length === 0 && (
                <div className="py-24 text-center text-slate-400 animate-in zoom-in duration-700">
                  <Search size={64} className="mx-auto mb-6 opacity-10 animate-pulse" />
                  <p className="font-black text-2xl tracking-tighter">No records matching your search.</p>
                  <p className="text-slate-300 font-medium mt-2">Try searching by name or regimental number.</p>
                </div>
              )}
            </div>
            
            <div className="p-8 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-center">
               <button 
                 onClick={() => setViewingDetailsDate(null)} 
                 className="px-12 py-5 bg-ncc-navy text-white rounded-[2rem] font-black text-xl hover:bg-black transition-all shadow-2xl hover:shadow-ncc-navy/20 transform hover:-translate-y-1 active:scale-95"
               >
                 Close Detailed View
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const TabButton: React.FC<{active: boolean, onClick: () => void, icon: React.ReactNode, label: string}> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex items-center space-x-2 px-6 py-4 rounded-xl font-black text-sm transition-all whitespace-nowrap group active:scale-95 ${active ? 'bg-white dark:bg-slate-800 text-ncc-navy dark:text-ncc-skyblue shadow-xl ring-1 ring-slate-200 dark:ring-slate-700' : 'text-slate-500 hover:text-ncc-navy dark:hover:text-white'}`}
  >
    <div className={`transition-transform duration-300 ${active ? 'scale-110 rotate-3' : 'group-hover:rotate-12'}`}>
      {icon}
    </div>
    <span className="relative">
      {label}
      {active && <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-ncc-red rounded-full animate-in slide-in-from-left duration-300"></span>}
    </span>
  </button>
);

const StatusBtn: React.FC<{active: boolean, onClick: () => void, status: string, color: string}> = ({ active, onClick, status, color }) => (
  <button 
    onClick={onClick}
    className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black transition-all transform active:scale-75 hover:scale-105 shadow-sm border-2 ${active ? `${color} text-white border-transparent shadow-xl scale-110 ring-4 ring-offset-2 ring-ncc-navy/5` : 'bg-white dark:bg-slate-800 text-slate-400 border-slate-100 dark:border-slate-700 hover:border-slate-300'}`}
  >
    <span className="text-lg">{status}</span>
  </button>
);

const StatMini: React.FC<{ label: string, val: number, color: string }> = ({ label, val, color }) => (
  <div className="text-center p-4 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col justify-center transition-all hover:scale-[1.03] hover:shadow-lg hover:border-ncc-navy/20 cursor-default">
    <p className="text-[10px] font-black uppercase text-slate-400 mb-1 truncate tracking-widest">{label}</p>
    <p className={`text-3xl font-black ${color} animate-in pop-in duration-700`}>{val}</p>
  </div>
);
