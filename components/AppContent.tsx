import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Hero } from './Hero';
import { About } from './About';
import { Benefits } from './Benefits';
import { CampsEvents } from './CampsEvents';
import { Achievements } from './Achievements';
import { EnrollmentForm } from './EnrollmentForm';
import { AdminDashboard } from './AdminDashboard';
import { AttendanceSystem } from './AttendanceSystem';
import { ModernLoginPage } from './ModernLoginPage';
import { Dashboard } from './Dashboard';
import { ProtectedRoute } from './ProtectedRoute';
import { Footer } from './Footer';
import { BlackBookReference } from './BlackBookReference';
import { DatabaseDashboard } from './DatabaseDashboard';
import { CadetEnrollment, AttendanceRecord } from '../types';
import { useToast } from '../contexts/ToastContext';
import { sendEnrollmentConfirmation } from '../lib/emailService';

export const AppContent: React.FC = () => {
  const toast = useToast();
  
  const [enrollments, setEnrollments] = useState<CadetEnrollment[]>(() => {
    try {
      const saved = localStorage.getItem('ncc_enrollments');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Load enrollments from SQLite API on mount
  useEffect(() => {
    const loadEnrollments = async () => {
      try {
        // Try to load from SQLite API first
        const response = await fetch('/api/enrollments');
        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data && result.data.length > 0) {
            // Convert from database format to CadetEnrollment format
            const dbEnrollments = result.data.map((row: any) => ({
              id: row.id,
              regimentalNo: row.regimental_no,
              fullName: row.full_name,
              email: row.email,
              phone: row.phone,
              aadhaarNumber: row.aadhaar_number,
              collegeId: row.college_id,
              dob: row.dob,
              gender: row.gender,
              bloodGroup: row.blood_group,
              address: row.address,
              nccYear: row.ncc_year,
              documents: JSON.parse(row.documents || '{}'),
              enrollmentDate: row.created_at,
              status: row.status,
            }));
            setEnrollments(dbEnrollments);
            console.log('Loaded enrollments from SQLite:', dbEnrollments.length);
            return;
          }
        }
        
        // Fallback to localStorage if API fails or returns empty
        const saved = localStorage.getItem('ncc_enrollments');
        if (saved) {
          setEnrollments(JSON.parse(saved));
          console.log('Loaded enrollments from localStorage');
        }
      } catch (error) {
        console.error('Error loading enrollments:', error);
        // Fallback to localStorage
        const saved = localStorage.getItem('ncc_enrollments');
        if (saved) {
          setEnrollments(JSON.parse(saved));
        }
      }
    };
    
    loadEnrollments();
  }, []);
  
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceRecord[]>(() => {
    try {
      const saved = localStorage.getItem('ncc_attendance_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleEnroll = async (data: CadetEnrollment): Promise<void> => {
    try {
      console.log('📝 Submitting enrollment:', data.fullName, 'Status:', data.status || 'pending');
      
      // Save to SQLite database via API FIRST
      const response = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: data.id,
          user_id: null,
          full_name: data.fullName,
          email: data.email,
          phone: data.phone,
          aadhaar_number: data.aadhaarNumber,
          college_id: data.collegeId || '',
          dob: data.dob,
          gender: data.gender,
          blood_group: data.bloodGroup,
          address: data.address,
          ncc_year: data.nccYear,
          regimental_no: data.regimentalNo || '',
          documents: JSON.stringify(data.documents || {}),
          status: data.status || 'pending'
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || `Server returned ${response.status}: ${response.statusText}`;
        console.warn('⚠️ Database save failed:', errorMessage);
        
        // Save to localStorage as fallback
        const updated = [data, ...enrollments];
        setEnrollments(updated);
        localStorage.setItem('ncc_enrollments', JSON.stringify(updated));
        
        toast.warning('⚠️ Saved locally. Database sync will retry later.');
        // Don't throw - allow success panel to show
        return;
      }
      
      const result = await response.json();
      console.log('✅ Enrollment saved to SQLite database:', result);
      
      // Force checkpoint to ensure data is written to disk
      await fetch('/api/checkpoint', { method: 'POST' });
      console.log('✅ Database checkpoint completed');
      
      // Update local state after successful database save
      const updated = [data, ...enrollments];
      setEnrollments(updated);
      localStorage.setItem('ncc_enrollments', JSON.stringify(updated));
      
      // Send confirmation email to user using EmailJS
      try {
        console.log('📧 Sending confirmation email to:', data.email);
        const emailResult = await sendEnrollmentConfirmation(
          data.fullName,
          data.email,
          data.id,
          data.nccYear
        );
        
        if (emailResult.success) {
          console.log('✅ Confirmation email sent successfully');
          toast.success('📧 Confirmation email sent to ' + data.email);
        } else {
          console.warn('⚠️ Failed to send confirmation email:', emailResult.error);
          toast.warning('⚠️ Enrollment saved but email notification failed');
        }
      } catch (emailError) {
        console.warn('⚠️ Email sending failed:', emailError);
        // Don't fail the enrollment if email fails
      }
      
      toast.success('✅ Enrollment submitted successfully!');
    } catch (error: any) {
      console.error("❌ Error during enrollment:", error);
      
      // Save to localStorage as fallback
      const updated = [data, ...enrollments];
      setEnrollments(updated);
      localStorage.setItem('ncc_enrollments', JSON.stringify(updated));
      
      toast.warning('⚠️ Enrollment saved locally. Will sync to database later.');
      // Don't throw - allow success panel to show
    }
  };

  const handleUpdateEnrollmentStatus = async (id: string, status: 'approved' | 'rejected' | 'archived' | 'deleted') => {
    try {
      console.log(`Updating enrollment ${id} to status: ${status}`);
      
      // Update in SQLite database via API
      if (status === 'deleted') {
        const response = await fetch(`/api/enrollments/${id}`, {
          method: 'DELETE'
        });
        if (!response.ok) {
          throw new Error('Failed to delete enrollment from database');
        }
        console.log('Enrollment deleted from SQLite');
      } else {
        const response = await fetch(`/api/enrollments/${id}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        });
        if (!response.ok) {
          throw new Error('Failed to update enrollment status in database');
        }
        console.log('Enrollment status updated in SQLite to:', status);
      }
      
      // Force database checkpoint to ensure data is written
      await fetch('/api/checkpoint', { method: 'POST' });
      
      // Wait a moment for database to sync
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Reload enrollments from database to ensure sync
      console.log('Reloading enrollments from database...');
      const enrollResponse = await fetch('/api/enrollments');
      if (!enrollResponse.ok) {
        throw new Error('Failed to reload enrollments from database');
      }
      
      const result = await enrollResponse.json();
      console.log('API response:', result);
      
      if (result.success && result.data) {
        const dbEnrollments = result.data.map((row: any) => ({
          id: row.id,
          regimentalNo: row.regimental_no || row.college_id,
          fullName: row.full_name,
          email: row.email,
          phone: row.phone,
          aadhaarNumber: row.aadhaar_number,
          collegeId: row.college_id,
          dob: row.dob,
          gender: row.gender,
          bloodGroup: row.blood_group,
          address: row.address,
          nccYear: row.ncc_year,
          documents: typeof row.documents === 'string' ? JSON.parse(row.documents || '{}') : (row.documents || {}),
          enrollmentDate: row.created_at,
          status: row.status,
        }));
        
        console.log('Transformed enrollments:', dbEnrollments.length);
        console.log('Updated enrollment:', dbEnrollments.find(e => e.id === id));
        
        setEnrollments(dbEnrollments);
        localStorage.setItem('ncc_enrollments', JSON.stringify(dbEnrollments));
        
        toast.success(`✅ Status updated to ${status}! Data refreshed.`);
        return;
      } else {
        throw new Error('Invalid response from database');
      }
    } catch (error: any) {
      console.error("Failed to update status:", error);
      toast.error(`Failed to update: ${error.message}`);
      
      // Fallback: Update local state only
      let updated: CadetEnrollment[];
      if (status === 'deleted') {
        updated = enrollments.filter(e => e.id !== id);
      } else {
        updated = enrollments.map(e => e.id === id ? { ...e, status: status as any } : e);
      }
      setEnrollments(updated);
      localStorage.setItem('ncc_enrollments', JSON.stringify(updated));
    }
  };

  const handleSaveAttendance = async (records: AttendanceRecord[]) => {
    try {
      // Save to SQLite database via API
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(records)
      });
      
      if (response.ok) {
        console.log('Attendance saved to SQLite database');
        toast.success('Attendance saved to database successfully!');
      } else {
        console.warn('Failed to save to SQLite, falling back to localStorage');
        toast.warning('Saved locally, but database sync failed');
      }
      
      // Also save to localStorage for backup
      const currentDates = new Set(records.map(r => r.date));
      const updated = [
        ...records,
        ...attendanceLogs.filter(log => !currentDates.has(log.date))
      ];
      setAttendanceLogs(updated);
      localStorage.setItem('ncc_attendance_logs', JSON.stringify(updated));
    } catch (error) {
      console.error("Failed to save attendance:", error);
      toast.error('Failed to save attendance');
    }
  };

  // Manual refresh function for admin dashboard
  const handleRefreshEnrollments = async () => {
    try {
      const saved = localStorage.getItem('ncc_enrollments');
      if (saved) {
        setEnrollments(JSON.parse(saved));
        console.log('Enrollments manually refreshed from localStorage');
        toast.success('Enrollments refreshed successfully!');
      }
    } catch (error) {
      console.error('Error refreshing enrollments:', error);
      toast.error('Failed to refresh enrollments');
      throw error;
    }
  };

  const HomePage = () => (
    <div className="animate-in fade-in duration-1000">
      <Hero />
      <About />
      <Benefits />
      <CampsEvents />
      <Achievements />
    </div>
  );

  return (
    <div className="min-h-screen transition-colors duration-500">
      <Navbar />
    
      <main className="pt-24">
        <Routes>
          <Route path="/" element={<HomePage />} />
          
          {/* Authentication Route - Modern Login Page */}
          <Route path="/login" element={<ModernLoginPage />} />
          
          {/* Public Pages */}
          <Route path="/about" element={
            <div className="py-12 px-4 container mx-auto max-w-7xl">
              <About />
            </div>
          } />
          <Route path="/camps" element={
            <div className="py-12 px-4 container mx-auto max-w-7xl">
              <CampsEvents />
            </div>
          } />
          <Route path="/achievements" element={
            <div className="py-12 px-4 container mx-auto max-w-7xl">
              <Achievements />
            </div>
          } />
          <Route path="/blackbook" element={
            <div className="py-12 px-4 container mx-auto max-w-7xl">
              <BlackBookReference />
            </div>
          } />
          
          {/* Protected: Dashboard - All logged-in users */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <div className="py-12 px-4 container mx-auto max-w-7xl">
                <Dashboard enrollments={enrollments} />
              </div>
            </ProtectedRoute>
          } />
          
          {/* Protected: Enrollment Form - All logged-in users */}
          <Route path="/enroll" element={
            <ProtectedRoute>
              <div className="py-12 px-4 container mx-auto max-w-7xl">
                <EnrollmentForm 
                  existingEnrollments={enrollments}
                  onSubmit={handleEnroll} 
                  onCancel={() => window.history.back()} 
                />
              </div>
            </ProtectedRoute>
          } />
          
          {/* Protected: Admin Dashboard - Admin only */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <div className="py-12 px-4 container mx-auto max-w-7xl">
                <AdminDashboard 
                  enrollments={enrollments} 
                  onUpdateStatus={handleUpdateEnrollmentStatus}
                  isAuthenticated={true}
                  onLogin={() => true}
                  onRefresh={handleRefreshEnrollments}
                />
              </div>
            </ProtectedRoute>
          } />
          
          {/* Protected: Database Dashboard - Admin only */}
          <Route path="/database" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <div className="py-8">
                <DatabaseDashboard />
              </div>
            </ProtectedRoute>
          } />
          
          {/* Protected: Attendance System - Admin only */}
          <Route path="/attendance" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <div className="py-12 px-4 container mx-auto max-w-7xl">
                <AttendanceSystem 
                  enrollments={enrollments} 
                  attendanceLogs={attendanceLogs}
                  onSave={handleSaveAttendance}
                  isAuthenticated={true}
                  onLogin={() => true}
                />
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
};
