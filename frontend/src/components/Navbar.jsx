import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-800 text-white">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-lg font-semibold hover:text-slate-200">
          DMV Permit Practice
        </Link>

        {user && (
          <div className="flex items-center gap-4 text-sm">
            <Link to="/dashboard" className="hover:text-slate-200">
              Dashboard
            </Link>
            <Link to="/practice" className="hover:text-slate-200">
              Practice
            </Link>
            {user.isAdmin && (
              <Link to="/admin" className="hover:text-slate-200">
                Admin
              </Link>
            )}
            <span className="text-slate-400">|</span>
            <span className="text-slate-300">{user.username}</span>
            <button
              onClick={handleLogout}
              className="bg-slate-600 hover:bg-slate-500 px-3 py-1 rounded text-sm"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
