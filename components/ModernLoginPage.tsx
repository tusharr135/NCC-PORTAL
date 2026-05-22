import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, User, Lock, Mail, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

type LoginType = 'admin' | 'user';

// Predefined admin credentials
const ADMIN_EMAIL = 'admin@nccportal.com';
const ADMIN_PASSWORD = 'SDPALGHAR@123';

export const ModernLoginPage: React.FC = () => {
  const [loginType, setLoginType] = useState<LoginType>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Check hardcoded admin password
      if (adminPassword !== ADMIN_PASSWORD) {
        setError('Invalid admin password. Please check your password and try again.');
        setLoading(false);
        return;
      }

      // Store admin session in localStorage
      const adminUser = {
        id: 'admin-user-id',
        email: ADMIN_EMAIL,
        full_name: 'Admin',
        role: 'admin',
        created_at: new Date().toISOString()
      };
      
      localStorage.setItem('ncc_auth_user', JSON.stringify(adminUser));
      localStorage.setItem('ncc_auth_session', JSON.stringify({ 
        access_token: 'admin-token',
        user: adminUser 
      }));
      
      // Save login to SQLite database
      try {
        await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: adminUser.id,
            email: adminUser.email,
            full_name: adminUser.full_name,
            role: adminUser.role
          })
        });
        console.log('Admin login saved to SQLite database');
      } catch (dbError) {
        console.log('Failed to save admin login to database:', dbError);
      }
      
      console.log('Admin authenticated successfully');
      
      // Redirect to admin dashboard
      setTimeout(() => {
        navigate('/admin');
        window.location.reload(); // Reload to update auth context
      }, 300);
      
    } catch (err: any) {
      console.error('Admin login error:', err);
      setError(err.message || 'Login failed. Please try again.');
      setLoading(false);
    }
  };

  const handleUserLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate inputs
      if (!email || !password) {
        setError('Please enter both email and password');
        setLoading(false);
        return;
      }

      // Try Supabase authentication first
      try {
        const { error: authError, user } = await signIn(email, password);

        if (!authError && user) {
          // Successful Supabase login
          console.log('User authenticated via Supabase:', user);
          
          // Redirect based on role
          setTimeout(() => {
            if (user.role === 'admin') {
              navigate('/admin');
            } else {
              navigate('/dashboard');
            }
          }, 300);
          return;
        }
      } catch (supabaseError) {
        console.log('Supabase auth not available, using demo mode');
      }

      // Fallback: Demo user login (for testing without database)
      // This allows testing the UI without Supabase setup
      if (email === 'demo@nccportal.com' && password === 'demo123') {
        const demoUser = {
          id: 'demo-user-id',
          email: email,
          full_name: 'Demo User',
          role: 'user',
          created_at: new Date().toISOString()
        };
        
        localStorage.setItem('ncc_auth_user', JSON.stringify(demoUser));
        localStorage.setItem('ncc_auth_session', JSON.stringify({ 
          access_token: 'demo-token',
          user: demoUser 
        }));
        
        // Save login to SQLite database
        try {
          await fetch('/api/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: demoUser.id,
              email: demoUser.email,
              full_name: demoUser.full_name,
              role: demoUser.role
            })
          });
          console.log('Demo user login saved to SQLite database');
        } catch (dbError) {
          console.log('Failed to save demo user login to database:', dbError);
        }
        
        console.log('Demo user authenticated');
        
        setTimeout(() => {
          navigate('/dashboard');
          window.location.reload();
        }, 300);
        return;
      }

      // If we get here, credentials are invalid
      setError('Invalid email or password. Please check your credentials or use demo account (demo@nccportal.com / demo123)');
      setLoading(false);
      
    } catch (err: any) {
      console.error('User login error:', err);
      setError(err.message || 'Login failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#020617] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Subtle animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-900/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-slate-800/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-900/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8 animate-in fade-in slide-in-from-top duration-700">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600/20 to-indigo-600/20 backdrop-blur-sm rounded-2xl mb-4 shadow-2xl border border-blue-500/20">
            <Shield className="w-10 h-10 text-blue-400" />
          </div>
          <h1 className="text-3xl font-black text-white mb-2">NCC Portal</h1>
          <p className="text-slate-400 text-sm">SD Palghar Unit | 3 MAH BN</p>
        </div>

        {/* Main Card - Dark Glassmorphism */}
        <div className="bg-slate-900/40 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-700/30 overflow-hidden animate-in fade-in slide-in-from-bottom duration-700">
          {/* Tab Switcher */}
          <div className="flex border-b border-slate-700/30">
            <button
              onClick={() => {
                setLoginType('user');
                setError('');
                setAdminPassword('');
              }}
              className={`flex-1 py-4 px-6 font-semibold text-base transition-all duration-300 relative ${
                loginType === 'user'
                  ? 'text-white bg-slate-800/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/30'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <User size={20} />
                <span>User Login</span>
              </div>
              {loginType === 'user' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
              )}
            </button>
            
            <button
              onClick={() => {
                setLoginType('admin');
                setError('');
                setEmail('');
                setPassword('');
              }}
              className={`flex-1 py-4 px-6 font-semibold text-base transition-all duration-300 relative ${
                loginType === 'admin'
                  ? 'text-white bg-slate-800/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/30'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <Shield size={20} />
                <span>Admin Login</span>
              </div>
              {loginType === 'admin' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
              )}
            </button>
          </div>

          {/* Form Content */}
          <div className="p-8">
            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start space-x-3 animate-in fade-in slide-in-from-top duration-300">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Admin Login Form */}
            {loginType === 'admin' && (
              <form onSubmit={handleAdminLogin} className="space-y-6 animate-in fade-in duration-300">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-500/10 rounded-2xl mb-3 border border-indigo-500/20">
                    <Shield className="w-8 h-8 text-indigo-400" />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-1">Admin Access</h2>
                  <p className="text-slate-400 text-sm">Enter admin password to continue</p>
                </div>

                {/* Admin Email Display */}
                <div className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/30">
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Admin Email</p>
                      <p className="text-white font-medium text-sm">{ADMIN_EMAIL}</p>
                    </div>
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Admin Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                      type="password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-300"
                      required
                      disabled={loading}
                      autoComplete="current-password"
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Hint: Password is case-sensitive
                  </p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold text-base hover:from-indigo-700 hover:to-purple-700 focus:ring-4 focus:ring-indigo-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-indigo-500/25 flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <Shield size={20} />
                      <span>Access Admin Panel</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* User Login Form */}
            {loginType === 'user' && (
              <form onSubmit={handleUserLogin} className="space-y-6 animate-in fade-in duration-300">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/10 rounded-2xl mb-3 border border-blue-500/20">
                    <User className="w-8 h-8 text-blue-400" />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-1">User Login</h2>
                  <p className="text-slate-400 text-sm">Sign in to your account</p>
                </div>

                {/* Email Input */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your.email@example.com"
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                      required
                      disabled={loading}
                      autoComplete="email"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                      required
                      disabled={loading}
                      autoComplete="current-password"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold text-base hover:from-blue-700 hover:to-indigo-700 focus:ring-4 focus:ring-blue-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-blue-500/25 flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <User size={20} />
                      <span>Sign In</span>
                    </>
                  )}
                </button>

                {/* Demo Account Info */}
                <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <p className="text-xs text-blue-400 text-center">
                    <span className="font-semibold">Demo Account:</span> demo@nccportal.com / demo123
                  </p>
                </div>
              </form>
            )}

            {/* Footer Links */}
            <div className="mt-6 pt-6 border-t border-slate-700/30">
              <div className="text-center">
                <button
                  onClick={() => navigate('/')}
                  className="text-slate-400 hover:text-white text-sm transition-colors inline-flex items-center space-x-1"
                >
                  <span>←</span>
                  <span>Back to Home</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-6 text-center animate-in fade-in slide-in-from-bottom duration-700 delay-200">
          <p className="text-slate-500 text-sm">
            Secure authentication powered by Supabase
          </p>
        </div>
      </div>
    </div>
  );
};
