import React, { useState, useEffect } from 'react';
import { Search, Trash2, RefreshCw, Database, Filter, ChevronLeft, ChevronRight, Users, UserCheck, ClipboardList } from 'lucide-react';

interface Application {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  college_id: string;
  ncc_year: string;
  status: string;
  created_at: string;
}

interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  created_at: string;
}

interface Attendance {
  id: number;
  date: string;
  cadet_id: string;
  full_name: string;
  regimental_no: string;
  ncc_year: string;
  status: string;
  created_at: string;
}

export const DatabaseDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'enrollments' | 'users' | 'attendance'>('enrollments');
  const [applications, setApplications] = useState<Application[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [filteredApps, setFilteredApps] = useState<Application[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [filteredAttendance, setFilteredAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // Fetch all data from API
  const fetchAllData = async () => {
    setLoading(true);
    try {
      // Fetch enrollments
      const enrollResponse = await fetch('/api/enrollments');
      const enrollData = await enrollResponse.json();
      if (enrollData.success) {
        const formattedEnrollments = enrollData.data.map((row: any) => ({
          id: row.id,
          full_name: row.full_name,
          email: row.email,
          phone: row.phone,
          address: row.address,
          college_id: row.college_id,
          ncc_year: row.ncc_year,
          status: row.status,
          created_at: row.created_at,
        }));
        setApplications(formattedEnrollments);
        setFilteredApps(formattedEnrollments);
      }

      // Fetch users
      const usersResponse = await fetch('/api/users');
      const usersData = await usersResponse.json();
      if (usersData.success) {
        setUsers(usersData.data);
        setFilteredUsers(usersData.data);
      }

      // Fetch attendance
      const attendanceResponse = await fetch('/api/attendance');
      const attendanceData = await attendanceResponse.json();
      if (attendanceData.success) {
        setAttendance(attendanceData.data);
        setFilteredAttendance(attendanceData.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Filter and search for enrollments
  useEffect(() => {
    let filtered = applications;

    if (statusFilter !== 'all') {
      filtered = filtered.filter(app => app.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(app =>
        app.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.phone.includes(searchTerm) ||
        app.college_id?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredApps(filtered);
    setCurrentPage(1);
  }, [searchTerm, statusFilter, applications]);

  // Filter and search for users
  useEffect(() => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
    setCurrentPage(1);
  }, [searchTerm, users]);

  // Filter and search for attendance
  useEffect(() => {
    let filtered = attendance;

    if (searchTerm) {
      filtered = filtered.filter(att =>
        att.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        att.regimental_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        att.date.includes(searchTerm)
      );
    }

    setFilteredAttendance(filtered);
    setCurrentPage(1);
  }, [searchTerm, attendance]);

  // Get current data based on active tab
  const getCurrentData = () => {
    switch (activeTab) {
      case 'enrollments':
        return filteredApps;
      case 'users':
        return filteredUsers;
      case 'attendance':
        return filteredAttendance;
      default:
        return [];
    }
  };

  const currentData = getCurrentData();
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = currentData.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(currentData.length / recordsPerPage);

  // Delete application
  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;

    try {
      const response = await fetch(`/api/enrollments/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        alert('Record deleted successfully');
        fetchAllData();
      }
    } catch (error) {
      console.error('Error deleting record:', error);
      alert('Failed to delete record');
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      approved: 'bg-green-100 text-green-800 border-green-300',
      rejected: 'bg-red-100 text-red-800 border-red-300',
      admin: 'bg-blue-100 text-blue-800 border-blue-300',
      user: 'bg-purple-100 text-purple-800 border-purple-300',
      Present: 'bg-green-100 text-green-800 border-green-300',
      Absent: 'bg-red-100 text-red-800 border-red-300'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-8 mb-6 mt-4">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <Database size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-gray-900 dark:text-white">
                  Admin Database Dashboard
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  View all data from SQLite database (Enrollments, Users, Attendance)
                </p>
              </div>
            </div>
            <button
              onClick={fetchAllData}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex space-x-2 mb-6 border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={() => { setActiveTab('enrollments'); setSearchTerm(''); setStatusFilter('all'); }}
              className={`flex items-center space-x-2 px-6 py-3 font-bold transition-colors border-b-2 ${
                activeTab === 'enrollments'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-blue-600'
              }`}
            >
              <ClipboardList size={20} />
              <span>Enrollments ({applications.length})</span>
            </button>
            <button
              onClick={() => { setActiveTab('users'); setSearchTerm(''); setStatusFilter('all'); }}
              className={`flex items-center space-x-2 px-6 py-3 font-bold transition-colors border-b-2 ${
                activeTab === 'users'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-blue-600'
              }`}
            >
              <Users size={20} />
              <span>Users ({users.length})</span>
            </button>
            <button
              onClick={() => { setActiveTab('attendance'); setSearchTerm(''); setStatusFilter('all'); }}
              className={`flex items-center space-x-2 px-6 py-3 font-bold transition-colors border-b-2 ${
                activeTab === 'attendance'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-blue-600'
              }`}
            >
              <UserCheck size={20} />
              <span>Attendance ({attendance.length})</span>
            </button>
          </div>

          {/* Stats - Only for Enrollments */}
          {activeTab === 'enrollments' && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold">Total Applications</p>
                <p className="text-3xl font-black text-blue-900 dark:text-blue-100">{applications.length}</p>
              </div>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 border border-yellow-200 dark:border-yellow-800">
                <p className="text-sm text-yellow-600 dark:text-yellow-400 font-semibold">Pending</p>
                <p className="text-3xl font-black text-yellow-900 dark:text-yellow-100">
                  {applications.filter(a => a.status === 'pending').length}
                </p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
                <p className="text-sm text-green-600 dark:text-green-400 font-semibold">Approved</p>
                <p className="text-3xl font-black text-green-900 dark:text-green-100">
                  {applications.filter(a => a.status === 'approved').length}
                </p>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-600 dark:text-red-400 font-semibold">Rejected</p>
                <p className="text-3xl font-black text-red-900 dark:text-red-100">
                  {applications.filter(a => a.status === 'rejected').length}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-800 dark:text-white"
              />
            </div>

            {/* Status Filter - Only for Enrollments */}
            {activeTab === 'enrollments' && (
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-800 dark:text-white appearance-none"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw size={40} className="animate-spin text-blue-600" />
            </div>
          ) : currentRecords.length === 0 ? (
            <div className="text-center py-20">
              <Database size={64} className="mx-auto text-gray-300 mb-4" />
              <p className="text-xl font-bold text-gray-600 dark:text-gray-400">No records found</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                {/* Enrollments Table */}
                {activeTab === 'enrollments' && (
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Name</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Email</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Phone</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Address</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Course</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Date</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Status</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {currentRecords.map((app: any) => (
                        <tr key={app.id} className="hover:bg-gray-50 dark:hover:bg-slate-800">
                          <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">{app.full_name}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{app.email}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{app.phone}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">{app.address}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{app.ncc_year}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{new Date(app.created_at).toLocaleDateString()}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(app.status)}`}>
                              {app.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <button onClick={() => handleDelete(app.id)} className="text-red-600 hover:text-red-800">
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* Users Table */}
                {activeTab === 'users' && (
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">ID</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Full Name</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Email</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Role</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Created Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {currentRecords.map((user: any) => (
                        <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-slate-800">
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 font-mono">{user.id}</td>
                          <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">{user.full_name}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{user.email}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(user.role)}`}>
                              {user.role.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{new Date(user.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* Attendance Table */}
                {activeTab === 'attendance' && (
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">ID</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Date</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Cadet Name</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Reg No</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Year</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Status</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Recorded At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {currentRecords.map((att: any) => (
                        <tr key={att.id} className="hover:bg-gray-50 dark:hover:bg-slate-800">
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{att.id}</td>
                          <td className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white">{att.date}</td>
                          <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">{att.full_name}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{att.regimental_no || 'N/A'}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{att.ncc_year || 'N/A'}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(att.status)}`}>
                              {att.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{new Date(att.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="bg-gray-50 dark:bg-slate-800 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Showing {indexOfFirstRecord + 1} to {Math.min(indexOfLastRecord, currentData.length)} of {currentData.length} results
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <span className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Page {currentPage} of {totalPages}
                      </span>
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
