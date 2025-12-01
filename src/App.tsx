import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { getSupabaseClient } from './utils/supabase/client';
import { Header } from './components/Header';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Upload } from './pages/Upload';
import { Profile } from './pages/Profile';
import { ComponentDetail } from './pages/ComponentDetail';

type Page = 'home' | 'login' | 'signup' | 'upload' | 'profile' | 'component';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [editingComponent, setEditingComponent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const supabase = getSupabaseClient();
      const { data: { session }, error } = await supabase.auth.getSession();

      if (session && !error) {
        setUser(session.user);
        setAccessToken(session.access_token);
      }
    } catch (error) {
      console.error('Session check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (token: string) => {
    setAccessToken(token);
    checkSession();
    setCurrentPage('home');
  };

  const handleSignup = (token: string) => {
    setAccessToken(token);
    checkSession();
    setCurrentPage('home');
  };

  const handleLogout = async () => {
    try {
      const supabase = getSupabaseClient();
      await supabase.auth.signOut();
      setUser(null);
      setAccessToken(null);
      setCurrentPage('home');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleNavigate = (page: string) => {
    if (page === 'upload' && !user) {
      setCurrentPage('login');
      return;
    }
    if (page === 'profile' && !user) {
      setCurrentPage('login');
      return;
    }
    setCurrentPage(page as Page);
    setEditingComponent(null);
  };

  const handleNavigateToComponent = (id: string) => {
    setSelectedComponentId(id);
    setCurrentPage('component');
  };

  const handleBackFromComponent = () => {
    setSelectedComponentId(null);
    setEditingComponent(null);
    setCurrentPage('home');
  };

  const handleEditComponent = (component: any) => {
    setEditingComponent(component);
    setCurrentPage('upload');
  };

  const handleBackFromUpload = () => {
    setEditingComponent(null);
    if (selectedComponentId) {
      setCurrentPage('component');
    } else {
      setCurrentPage('home');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {currentPage !== 'login' && currentPage !== 'signup' && (
        <Header
          user={user}
          onLogout={handleLogout}
          onNavigate={handleNavigate}
          currentPage={currentPage}
        />
      )}

      {currentPage === 'home' && (
        <Home onNavigateToComponent={handleNavigateToComponent} />
      )}

      {currentPage === 'login' && (
        <Login onLogin={handleLogin} onNavigate={handleNavigate} />
      )}

      {currentPage === 'signup' && (
        <Signup onSignup={handleSignup} onNavigate={handleNavigate} />
      )}

      {currentPage === 'upload' && user && accessToken && (
        <Upload
          onBack={handleBackFromUpload}
          accessToken={accessToken}
          editingComponent={editingComponent}
        />
      )}

      {currentPage === 'profile' && user && (
        <Profile
          user={user}
          onNavigateToComponent={handleNavigateToComponent}
        />
      )}

      {currentPage === 'component' && selectedComponentId && (
        <ComponentDetail
          componentId={selectedComponentId}
          onBack={handleBackFromComponent}
          onNavigateToComponent={handleNavigateToComponent}
          onEdit={handleEditComponent}
          user={user}
          accessToken={accessToken}
        />
      )}
    </div>
  );
}
