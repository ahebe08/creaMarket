import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Bell, Heart, User, Upload, Search, Menu, X, LogOut } from 'lucide-react';

type NavbarProps = {
  onNavigate: (page: string) => void;
  currentPage: string;
};

export function Navbar({ onNavigate, currentPage }: NavbarProps) {
  const { user, profile, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      onNavigate('home');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center space-x-2"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">CréaMarket</span>
            </button>

            <div className="hidden md:flex items-center space-x-6">
              <button
                onClick={() => onNavigate('explore')}
                className={`${
                  currentPage === 'explore'
                    ? 'text-orange-600 font-semibold'
                    : 'text-gray-600 hover:text-orange-600'
                } transition-colors`}
              >
                Explorer
              </button>
              {user && (
                <button
                  onClick={() => onNavigate('dashboard')}
                  className={`${
                    currentPage === 'dashboard'
                      ? 'text-orange-600 font-semibold'
                      : 'text-gray-600 hover:text-orange-600'
                  } transition-colors`}
                >
                  Tableau de bord
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <button
                  onClick={() => onNavigate('search')}
                  className="p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all"
                >
                  <Search className="w-5 h-5" />
                </button>

                {(profile?.role === 'creative' || profile?.role === 'both') && (
                  <button
                    onClick={() => onNavigate('upload')}
                    className="hidden md:flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Publier</span>
                  </button>
                )}

                <button
                  onClick={() => onNavigate('notifications')}
                  className="relative p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all"
                >
                  <Bell className="w-5 h-5" />
                </button>

                <button
                  onClick={() => onNavigate('profile')}
                  className="p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all"
                >
                  <User className="w-5 h-5" />
                </button>

                <button
                  onClick={handleSignOut}
                  className="hidden md:flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Déconnexion</span>
                </button>

                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="md:hidden p-2 text-gray-600 hover:text-orange-600"
                >
                  {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => onNavigate('login')}
                  className="px-4 py-2 text-orange-600 hover:text-orange-700 font-medium transition-colors"
                >
                  Connexion
                </button>
                <button
                  onClick={() => onNavigate('signup')}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  S'inscrire
                </button>
              </div>
            )}
          </div>
        </div>

        {menuOpen && user && (
          <div className="md:hidden py-4 space-y-2 border-t border-gray-200">
            <button
              onClick={() => {
                onNavigate('explore');
                setMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-2 text-gray-600 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-all"
            >
              Explorer
            </button>
            <button
              onClick={() => {
                onNavigate('dashboard');
                setMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-2 text-gray-600 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-all"
            >
              Tableau de bord
            </button>
            {(profile?.role === 'creative' || profile?.role === 'both') && (
              <button
                onClick={() => {
                  onNavigate('upload');
                  setMenuOpen(false);
                }}
                className="block w-full text-left px-4 py-2 text-gray-600 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-all"
              >
                Publier une création
              </button>
            )}
            <button
              onClick={() => {
                handleSignOut();
                setMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-2 text-gray-600 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-all"
            >
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
