import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { ProfilePage } from './pages/ProfilePage';
import { UploadPage } from './pages/UploadPage';
import { CreationDetailPage } from './pages/CreationDetailPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SubscriptionPage } from './pages/SubscriptionPage';
import { Creation } from './lib/supabase';

type Page = 'home' | 'explore' | 'profile' | 'dashboard' | 'upload' | 'creation' | 'notifications' | 'subscription' | 'login' | 'signup' | 'search' | 'settings';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [selectedCreation, setSelectedCreation] = useState<Creation | null>(null);

  const handleNavigate = (page: string, data?: any) => {
    if (page === 'creation' && data) {
      setSelectedCreation(data);
    }
    setCurrentPage(page as Page);
    window.scrollTo(0, 0);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'explore':
      case 'search':
        return <ExplorePage onNavigate={handleNavigate} />;
      case 'profile':
      case 'dashboard':
        return <ProfilePage onNavigate={handleNavigate} />;
      case 'upload':
        return <UploadPage onNavigate={handleNavigate} />;
      case 'creation':
        return selectedCreation ? (
          <CreationDetailPage creation={selectedCreation} onNavigate={handleNavigate} />
        ) : (
          <ExplorePage onNavigate={handleNavigate} />
        );
      case 'notifications':
        return <NotificationsPage onNavigate={handleNavigate} />;
      case 'subscription':
      case 'settings':
        return <SubscriptionPage onNavigate={handleNavigate} />;
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        {currentPage !== 'home' && (
          <Navbar onNavigate={handleNavigate} currentPage={currentPage} />
        )}

        {renderPage()}

        {(currentPage === 'login' || currentPage === 'signup') && (
          <AuthModal
            mode={authMode}
            onClose={() => handleNavigate('home')}
            onSwitchMode={() => {
              setAuthMode(authMode === 'login' ? 'signup' : 'login');
              handleNavigate(authMode === 'login' ? 'signup' : 'login');
            }}
          />
        )}
      </div>
    </AuthProvider>
  );
}

export default App;
