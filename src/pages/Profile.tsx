import { useState, useEffect } from 'react';
import { User, Calendar, Package } from 'lucide-react';
import { ComponentCard } from '../components/ComponentCard';
import { getUserComponents, getUserProfile } from '../lib/api';
import { User as SupabaseUser } from '@supabase/supabase-js';

interface ProfileProps {
  user: SupabaseUser;
  onNavigateToComponent: (id: string) => void;
}

export function Profile({ user, onNavigateToComponent }: ProfileProps) {
  const [profile, setProfile] = useState<any>(null);
  const [components, setComponents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfileData();
  }, [user.id]);

  const loadProfileData = async () => {
    try {
      const [profileData, componentsData] = await Promise.all([
        getUserProfile(user.id),
        getUserComponents(user.id)
      ]);

      setProfile(profileData.profile);
      setComponents(componentsData.components || []);
    } catch (error) {
      console.error('Failed to load profile data:', error);
    } finally {
      setLoading(false);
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
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
              <User className="w-12 h-12" />
            </div>
            <div>
              <h1 className="mb-2">{profile?.name || 'Developer'}</h1>
              <p className="text-blue-100 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Joined {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Recently'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Package className="w-5 h-5 text-blue-600" />
                <span className="text-2xl text-gray-900">{components.length}</span>
              </div>
              <p className="text-gray-600">Components</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <User className="w-5 h-5 text-blue-600" />
                <span className="text-2xl text-gray-900">{profile?.email || ''}</span>
              </div>
              <p className="text-gray-600">Email</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <span className="text-2xl text-gray-900">
                  {components.length > 0 
                    ? new Date(Math.max(...components.map(c => new Date(c.createdAt).getTime()))).toLocaleDateString()
                    : 'N/A'
                  }
                </span>
              </div>
              <p className="text-gray-600">Last Upload</p>
            </div>
          </div>
        </div>
      </div>

      {/* Components */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="mb-6 text-gray-900">Your Components</h2>

        {components.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="mb-2 text-gray-900">No components yet</h3>
            <p className="text-gray-600 mb-6">
              Start sharing your Flutter UI components with the community
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {components.map((component) => (
              <ComponentCard
                key={component.id}
                component={component}
                author={profile}
                onClick={() => onNavigateToComponent(component.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
