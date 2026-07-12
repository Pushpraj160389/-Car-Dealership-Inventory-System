import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  function handleLogout() {
    logout();
    setDropdownOpen(false);
    navigate('/login');
  }

  // Get user initials for avatar
  const getInitials = (email: string) => {
    return email.substring(0, 2).toUpperCase();
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-onyx-100/80 sticky top-0 z-40 transition-all duration-300">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="h-10 w-10 bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-500/20 group-hover:shadow-brand-500/30 transition-all duration-300 group-hover:scale-[1.04] group-hover:rotate-2">
            <svg className="w-5.5 h-5.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
              <circle cx="7" cy="17" r="2" />
              <path d="M9 17h6" />
              <circle cx="17" cy="17" r="2" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold text-onyx-950 tracking-tight font-display leading-none">
              Auto<span className="text-brand-500">Lot</span>
            </span>
            <span className="text-[9px] text-onyx-400 font-bold uppercase tracking-widest mt-0.5 leading-none">
              Marketplace
            </span>
          </div>
        </Link>

        {/* User Navigation / Profile Dropdown */}
        <div className="flex items-center gap-4">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 p-1 rounded-full border border-onyx-200/60 bg-onyx-50/50 hover:bg-onyx-100/60 hover:border-onyx-300/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-brand-500 to-brand-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  {getInitials(user.email)}
                </div>
                <span className="text-xs font-bold text-onyx-700 max-w-[100px] truncate hidden sm:inline ml-0.5">
                  {user.email.split('@')[0]}
                </span>
                <svg className={`w-3.5 h-3.5 text-onyx-400 transition-transform duration-200 mr-1.5 hidden sm:inline ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Polished Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-onyx-100 shadow-2xl p-2.5 z-50 origin-top-right transition-all duration-200">
                  <div className="px-3 py-2.5 border-b border-onyx-50">
                    <span className="block text-xs font-bold text-onyx-400 uppercase tracking-wider mb-1">Logged In As</span>
                    <span className="block text-sm font-bold text-onyx-900 truncate" title={user.email}>
                      {user.email}
                    </span>
                    <span className={`inline-flex items-center mt-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                      user.role === 'admin' 
                        ? 'bg-brand-50 text-brand-700 border border-brand-100' 
                        : 'bg-onyx-100 text-onyx-700'
                    }`}>
                      {user.role}
                    </span>
                  </div>

                  <div className="mt-1.5">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all duration-150 text-left"
                    >
                      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 01-3-3h4a3 3 0 013 3v1" />
                      </svg>
                      Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link 
                to="/login" 
                className={`text-sm font-bold transition-all duration-200 px-3.5 py-2 rounded-xl ${
                  location.pathname === '/login' 
                    ? 'text-brand-600 bg-brand-50/50' 
                    : 'text-onyx-600 hover:text-brand-500'
                }`}
              >
                Log in
              </Link>
              <Link 
                to="/register" 
                className="px-4.5 py-2 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 text-white text-sm font-bold hover:from-brand-600 hover:to-brand-700 shadow-md shadow-brand-500/10 hover:shadow-brand-500/20 active:scale-[0.98] transition-all duration-200"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
