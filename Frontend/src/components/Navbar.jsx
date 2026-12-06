import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckSquare, LogOut, User } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { logoutRequest } from '../api/authApi';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutRequest();
    } catch {
      // Ignore network errors on stateless JWT logout
    } finally {
      logout();
      toast.info('Logged out');
      navigate('/login');
    }
  };

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/tasks" className="flex items-center gap-2 font-semibold text-slate-900">
          <CheckSquare className="w-5 h-5 text-blue-600" />
          <span>Task Manager</span>
        </Link>

        {isAuthenticated && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-sm text-slate-600">
              <User className="w-4 h-4 text-slate-400" />
              <span>{user?.username || user?.email}</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}