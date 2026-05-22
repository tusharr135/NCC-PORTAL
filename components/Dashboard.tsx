import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, CheckCircle, XCircle, Clock, User, Mail, Phone, Calendar, RefreshCw } from 'lucide-react';
import { CadetEnrollment } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { getEnrollmentsByEmail } from '../lib/enrollmentService';

interface DashboardProps {
  enrollments: CadetEnrollment[];
}

export const Dashboard: React.FC<DashboardProps> = ({ enrollments }) => {
  const { user } = useAuth();
  const [userEnrollments, setUserEnrollments] = useState<CadetEnrollment[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Filter enrollments for current user and update whenever enrollments change
    if (user?.email) {
      const filtered = enrollments.filter(e => e.email === user.email);
      setUserEnrollments(filtered);
      console.log('Dashboard updated with enrollments:', filtered);
    }
  }, [enrollments, user?.email]); // Added user.email to dependencies

  const handleRefresh = async () => {
    if (!user?.email) return;
    
    setRefreshing(true);
    try {
      const result = await getEnrollmentsByEmail(user.email);
      if (result.success && result.data) {
        setUserEnrollments(result.data);
        console.log('Refreshed enrollments from Supabase');
      }
    } catch (error) {
      console.error('Error refreshing enrollments:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="text-green-500" size={24} />;
      case 'rejected':
        return <XCircle className="text-red-500" size={24} />;
      default:
        return <Clock className="text-yellow-500" size={24} />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'rejected':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      default:
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl p-8 mb-8 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-r from-ncc-navy to-ncc-red flex items-center justify-center">
              <User size={40} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-ncc-navy dark:text-white">Welcome, {user?.full_name}!</h1>
              <p className="text-slate-600 dark:text-slate-400 mt-1 capitalize">Role: {user?.role}</p>
              <p className="text-slate-500 dark:text-slate-500 text-sm">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm font-bold">Total Applications</p>
                <p className="text-3xl font-black text-ncc-navy dark:text-white mt-2">{userEnrollments.length}</p>
              </div>
              <FileText size={40} className="text-ncc-navy/20 dark:text-ncc-skyblue/20" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm font-bold">Approved</p>
                <p className="text-3xl font-black text-green-500 mt-2">
                  {userEnrollments.filter(e => e.status === 'approved').length}
                </p>
              </div>
              <CheckCircle size={40} className="text-green-500/20" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm font-bold">Pending</p>
                <p className="text-3xl font-black text-yellow-500 mt-2">
                  {userEnrollments.filter(e => e.status === 'pending').length}
                </p>
              </div>
              <Clock size={40} className="text-yellow-500/20" />
            </div>
          </div>
        </div>

        {/* Enrollment Applications */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl p-8 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black text-ncc-navy dark:text-white">My Enrollment Applications</h2>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center space-x-2 px-4 py-2 bg-ncc-navy text-white rounded-xl font-bold hover:bg-black transition-all disabled:opacity-50"
            >
              <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>

          {userEnrollments.length === 0 ? (
            <div className="text-center py-12">
              <FileText size={64} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
              <p className="text-slate-600 dark:text-slate-400 text-lg font-bold">No applications yet</p>
              <p className="text-slate-500 dark:text-slate-500 mt-2">Click "Enroll" to submit your first application</p>
              <button
                onClick={() => navigate('/enroll')}
                className="mt-6 px-8 py-3 bg-gradient-to-r from-ncc-navy to-ncc-red text-white rounded-xl font-bold hover:shadow-lg transition-all duration-300"
              >
                Apply Now
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {userEnrollments.map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(enrollment.status)}
                      <div>
                        <h3 className="text-lg font-black text-ncc-navy dark:text-white">{enrollment.fullName}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Application ID: {enrollment.id.slice(0, 8)}</p>
                      </div>
                    </div>
                    <span className={`px-4 py-2 rounded-xl text-sm font-bold border ${getStatusBadge(enrollment.status)} capitalize`}>
                      {enrollment.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400">
                      <Mail size={16} />
                      <span className="text-sm">{enrollment.email}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400">
                      <Phone size={16} />
                      <span className="text-sm">{enrollment.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400">
                      <Calendar size={16} />
                      <span className="text-sm">DOB: {enrollment.dateOfBirth}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400">
                      <FileText size={16} />
                      <span className="text-sm capitalize">{enrollment.wing} Wing</span>
                    </div>
                  </div>

                  {enrollment.status === 'pending' && (
                    <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                      <p className="text-yellow-600 dark:text-yellow-400 text-sm font-bold">
                        ⏳ Your application is under review. You will be notified once it's processed.
                      </p>
                    </div>
                  )}

                  {enrollment.status === 'approved' && (
                    <div className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                      <div className="flex items-start space-x-3">
                        <CheckCircle className="text-green-600 dark:text-green-400 flex-shrink-0 mt-1" size={20} />
                        <div className="flex-1">
                          <h4 className="text-green-700 dark:text-green-300 font-black text-base mb-2">
                            ✅ Application Approved
                          </h4>
                          <p className="text-green-700 dark:text-green-300 font-semibold text-sm mb-2">
                            Application Approved 🎉
                          </p>
                          <p className="text-green-600 dark:text-green-400 text-sm leading-relaxed">
                            Dear {enrollment.fullName},
                            <br /><br />
                            We are pleased to inform you that your application has been approved successfully. You may now proceed to the home page for further actions.
                          </p>
                          <button
                            onClick={() => navigate('/')}
                            className="mt-3 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-sm transition-all"
                          >
                            Go to Home Page
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {enrollment.status === 'rejected' && (
                    <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                      <div className="flex items-start space-x-3">
                        <XCircle className="text-red-600 dark:text-red-400 flex-shrink-0 mt-1" size={20} />
                        <div className="flex-1">
                          <h4 className="text-red-700 dark:text-red-300 font-black text-base mb-2">
                            ❌ Application Rejected
                          </h4>
                          <p className="text-red-700 dark:text-red-300 font-semibold text-sm mb-2">
                            Application Status Update
                          </p>
                          <p className="text-red-600 dark:text-red-400 text-sm leading-relaxed">
                            Dear {enrollment.fullName},
                            <br /><br />
                            Thank you for submitting your application. After careful review, we regret to inform you that your application has not been approved at this time. You may review the requirements and apply again if eligible.
                          </p>
                          <button
                            onClick={() => navigate('/')}
                            className="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-sm transition-all"
                          >
                            Go to Home Page
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
