import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

type TabType = 'login' | 'register';

export const AuthPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('login');
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Register state
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerRole, setRegisterRole] = useState<'user' | 'admin'>('user');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    if (!loginEmail || !loginPassword) {
      setLoginError('Please fill in all fields');
      setLoginLoading(false);
      return;
    }

    // Sign in with Supabase
    const { error, user } = await signIn(loginEmail, loginPassword);

    if (error) {
      setLoginError(error.message || 'Invalid email or password');
      setLoginLoading(false);
      return;
    }

    if (user) {
      setLoginLoading(false);
      
      // Redirect based on role
      setTimeout(() => {
        if (user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }, 500);
    } else {
      setLoginError('Login failed. Please try again.');
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');
    setRegisterLoading(true);

    // Validation
    if (!registerName || !registerEmail || !registerPassword || !registerConfirmPassword) {
      setRegisterError('Please fill in all fields');
      setRegisterLoading(false);
      return;
    }

    if (registerPassword.length < 6) {
      setRegisterError('Password must be at least 6 characters');
      setRegisterLoading(false);
      return;
    }

    if (registerPassword !== registerConfirmPassword) {
      setRegisterError('Passwords do not match');
      setRegisterLoading(false);
      return;
    }

    // Sign up with Supabase
    const { error } = await signUp(registerEmail, registerPassword, registerName, registerRole);

    if (error) {
      setRegisterError(error.message || 'Registration failed. Please try again.');
      setRegisterLoading(false);
      return;
    }

    // Success
    setRegisterSuccess(true);
    setRegisterLoading(false);

    // Switch to login tab after 2 seconds
    setTimeout(() => {
      setActiveTab('login');
      setRegisterSuccess(false);
      // Pre-fill login email
      setLoginEmail(registerEmail);
    }, 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-[#020617] to-[#0f172a]">
      <div className="w-full max-w-[440px]">
        {/* Card */}
        <div className="bg-[#1e293b] rounded-2xl shadow-2xl overflow-hidden">
          {/* Toggle Tabs */}
          <div className="flex border-b border-slate-700">
            <button
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-4 px-6 font-bold text-lg transition-all duration-300 ${
                activeTab === 'login'
                  ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={`flex-1 py-4 px-6 font-bold text-lg transition-all duration-300 ${
                activeTab === 'register'
                  ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              Register
            </button>
          </div>

          {/* Form Content */}
          <div className="p-8">
            {/* LOGIN FORM */}
            {activeTab === 'login' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-[#f1f5f9] mb-2">Welcome Back</h2>
                  <p className="text-slate-400 text-sm">Sign in to your account</p>
                </div>

                {loginError && (
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <p className="text-red-400 text-sm font-medium text-center">{loginError}</p>
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-5">
                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-[#f1f5f9] mb-2">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="your.email@example.com"
                        className="w-full pl-12 pr-4 py-3.5 bg-[#334155] border border-slate-600 rounded-xl text-[#f1f5f9] placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-medium text-[#f1f5f9] mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-12 pr-4 py-3.5 bg-[#334155] border border-slate-600 rounded-xl text-[#f1f5f9] placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>

                  {/* Login Button */}
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-xl font-bold text-lg hover:from-blue-700 hover:to-red-700 focus:ring-4 focus:ring-blue-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                  >
                    {loginLoading ? 'Signing In...' : 'Login'}
                  </button>
                </form>

                {/* Register Link */}
                <div className="text-center mt-6">
                  <p className="text-slate-400 text-sm">
                    Don't have an account?{' '}
                    <button
                      onClick={() => setActiveTab('register')}
                      className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
                    >
                      Register
                    </button>
                  </p>
                </div>
              </div>
            )}

            {/* REGISTER FORM */}
            {activeTab === 'register' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-[#f1f5f9] mb-2">Create Account</h2>
                  <p className="text-slate-400 text-sm">Join the NCC Portal</p>
                </div>

                {registerSuccess && (
                  <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                    <p className="text-green-400 font-medium text-center">Registration Successful!</p>
                    <p className="text-green-400/70 text-sm text-center mt-1">Redirecting to login...</p>
                  </div>
                )}

                {registerError && (
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <p className="text-red-400 text-sm font-medium text-center">{registerError}</p>
                  </div>
                )}

                <form onSubmit={handleRegister} className="space-y-5">
                  {/* Full Name */}
                  <div>
                    <label className="block text-sm font-medium text-[#f1f5f9] mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input
                        type="text"
                        value={registerName}
                        onChange={(e) => setRegisterName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full pl-12 pr-4 py-3.5 bg-[#334155] border border-slate-600 rounded-xl text-[#f1f5f9] placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-[#f1f5f9] mb-2">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input
                        type="email"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        placeholder="your.email@example.com"
                        className="w-full pl-12 pr-4 py-3.5 bg-[#334155] border border-slate-600 rounded-xl text-[#f1f5f9] placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>

                  {/* Role */}
                  <div>
                    <label className="block text-sm font-medium text-[#f1f5f9] mb-2">
                      Role
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <select
                        value={registerRole}
                        onChange={(e) => setRegisterRole(e.target.value as 'user' | 'admin')}
                        className="w-full pl-12 pr-4 py-3.5 bg-[#334155] border border-slate-600 rounded-xl text-[#f1f5f9] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 appearance-none cursor-pointer"
                        required
                      >
                        <option value="user">User (Cadet)</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-medium text-[#f1f5f9] mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input
                        type="password"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full pl-12 pr-4 py-3.5 bg-[#334155] border border-slate-600 rounded-xl text-[#f1f5f9] placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                        required
                        minLength={6}
                      />
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-sm font-medium text-[#f1f5f9] mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input
                        type="password"
                        value={registerConfirmPassword}
                        onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full pl-12 pr-4 py-3.5 bg-[#334155] border border-slate-600 rounded-xl text-[#f1f5f9] placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                        required
                        minLength={6}
                      />
                    </div>
                  </div>

                  {/* Register Button */}
                  <button
                    type="submit"
                    disabled={registerLoading || registerSuccess}
                    className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-xl font-bold text-lg hover:from-blue-700 hover:to-red-700 focus:ring-4 focus:ring-blue-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                  >
                    {registerLoading ? 'Creating Account...' : 'Register'}
                  </button>
                </form>

                {/* Login Link */}
                <div className="text-center mt-6">
                  <p className="text-slate-400 text-sm">
                    Already have an account?{' '}
                    <button
                      onClick={() => setActiveTab('login')}
                      className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
                    >
                      Login
                    </button>
                  </p>
                </div>
              </div>
            )}

            {/* Back to Home */}
            <div className="text-center mt-6 pt-6 border-t border-slate-700">
              <Link to="/" className="text-slate-400 hover:text-white text-sm transition-colors">
                ← Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
