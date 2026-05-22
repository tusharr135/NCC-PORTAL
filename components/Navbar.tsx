import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await signOut();
    setShowUserMenu(false);
    navigate('/');
  };

  const handleEnrollClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      navigate('/login');
    }
  };

  // Handle About navigation - works on all pages
  const handleAboutClick = (e: React.MouseEvent) => {
    e.preventDefault();
    
    // If we're on the homepage, scroll to About section
    if (location.pathname === '/') {
      const element = document.getElementById('about');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      // If we're on another page, navigate to homepage then scroll
      navigate('/');
      setTimeout(() => {
        const element = document.getElementById('about');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  // Build navigation items based on authentication and role
  const getNavItems = (): Array<{ name: string; path: string; requiresAuth?: boolean; isAbout?: boolean }> => {
    const items: Array<{ name: string; path: string; requiresAuth?: boolean; isAbout?: boolean }> = [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about', isAbout: true },
    ];

    if (user) {
      // Logged in users
      if (user.role === 'admin') {
        // Admin navigation: Home, About, Attendance, Enroll Requests, Enroll
        items.push({ name: 'Attendance', path: '/attendance' });
        items.push({ name: 'Enroll Requests', path: '/admin' });
        items.push({ name: 'Enroll', path: '/enroll', requiresAuth: true });
      } else {
        // User (Cadet) navigation: Home, About, Enroll
        items.push({ name: 'Enroll', path: '/enroll', requiresAuth: true });
      }
    } else {
      // Not logged in - public navigation: Home, About, Camps, Achievements, Enroll, Login
      items.push({ name: 'Camps', path: '/camps' });
      items.push({ name: 'Achievements', path: '/achievements' });
      items.push({ name: 'Enroll', path: '/enroll', requiresAuth: true });
      items.push({ name: 'Login', path: '/login' });
    }

    return items;
  };

  const navItems = getNavItems();

  return (
    <nav className="fixed top-0 w-full z-[100] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-24 items-center">
          <Link to="/" className="flex items-center space-x-4 group">
            <div className="w-16 h-16 bg-white dark:bg-slate-800 p-1.5 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-700 transition-transform group-hover:scale-110 flex items-center justify-center">
              <img 
                src="/1.jpg" 
                alt="NCC Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tighter text-ncc-navy dark:text-white block leading-none">SD PALGHAR NCC</span>
              <span className="text-[10px] uppercase font-black text-ncc-red tracking-[0.3em] mt-1">3 MAH BN | MUMBAI 'A'</span>
            </div>
          </Link>

          <div className="hidden lg:flex space-x-2 items-center">
            {navItems.map((link: any) => (
              link.isAbout ? (
                <button
                  key={link.name}
                  onClick={handleAboutClick}
                  className="px-4 py-2 rounded-lg font-bold transition-all duration-300 text-slate-600 dark:text-slate-300 hover:text-ncc-red hover:bg-slate-50 dark:hover:bg-slate-800 hover:scale-105 cursor-pointer"
                >
                  {link.name}
                </button>
              ) : (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={link.requiresAuth ? handleEnrollClick : undefined}
                  className={`px-4 py-2 rounded-lg font-bold transition-all duration-300 hover:scale-105 ${
                    isActive(link.path)
                      ? 'text-ncc-red bg-slate-50 dark:bg-slate-800'
                      : 'text-slate-600 dark:text-slate-300 hover:text-ncc-red hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {link.name}
                </Link>
              )
            ))}

            {/* User Profile Menu (when logged in) */}
            {user && user.email && (
              <div className="relative ml-4">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-3 px-4 py-2 rounded-lg bg-ncc-navy/10 dark:bg-ncc-navy/20 hover:bg-ncc-navy/20 dark:hover:bg-ncc-navy/30 transition-all duration-300 hover:scale-105 border border-ncc-navy/20"
                >
                  <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center overflow-hidden border-2 border-ncc-navy/20">
                    <img 
                      src="/1.jpg" 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user.role}</p>
                    <p className="text-sm font-bold text-ncc-navy dark:text-white max-w-[150px] truncate">
                      {user.email}
                    </p>
                  </div>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Account</p>
                      <p className="text-sm font-bold text-ncc-navy dark:text-white mt-1">{user.email}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 capitalize">Role: {user.role}</p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-2 px-4 py-3 text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-bold"
                    >
                      <LogOut size={18} />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="lg:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      <div className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[700px] border-t dark:border-slate-800' : 'max-h-0'}`}>
        <div className="bg-white dark:bg-slate-900 py-8 px-6 space-y-3">
          {navItems.map((link: any) => (
            link.isAbout ? (
              <button
                key={link.name}
                onClick={(e) => {
                  setIsOpen(false);
                  handleAboutClick(e);
                }}
                className="block w-full text-left px-4 py-3 rounded-xl font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-300 cursor-pointer"
              >
                {link.name}
              </button>
            ) : (
              <Link
                key={link.name}
                to={link.path}
                onClick={(e) => {
                  if (link.requiresAuth) {
                    handleEnrollClick(e);
                  }
                  setIsOpen(false);
                }}
                className="block w-full text-left px-4 py-3 rounded-xl font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-300"
              >
                {link.name}
              </Link>
            )
          ))}

          {/* Mobile User Info and Logout */}
          {user && user.email && (
            <>
              <div className="border-t dark:border-slate-800 pt-4 mt-4">
                <div className="px-4 py-3 bg-gradient-to-r from-ncc-navy/10 to-ncc-red/10 dark:from-ncc-navy/20 dark:to-ncc-red/20 rounded-xl border border-ncc-navy/20">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center overflow-hidden border-2 border-ncc-navy/20">
                      <img 
                        src="/1.jpg" 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Logged in as</p>
                      <p className="text-sm font-bold text-ncc-navy dark:text-white capitalize">{user.role}</p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-ncc-navy dark:text-white truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 transition-all duration-300 shadow-lg"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};
