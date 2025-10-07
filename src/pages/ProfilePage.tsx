import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Creation } from '../lib/supabase';
import { Settings, MapPin, Link as LinkIcon, Calendar, Heart, Download, Users, Star } from 'lucide-react';
import { CreationCard } from '../components/CreationCard';

type ProfilePageProps = {
  onNavigate: (page: string, data?: any) => void;
};

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { user, profile } = useAuth();
  const [creations, setCreations] = useState<Creation[]>([]);
  const [stats, setStats] = useState({
    totalLikes: 0,
    totalDownloads: 0,
    followers: 0,
  });
  const [activeTab, setActiveTab] = useState<'creations' | 'liked'>('creations');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserCreations();
      fetchStats();
    }
  }, [user, activeTab]);

  const fetchUserCreations = async () => {
    if (!user) return;

    try {
      if (activeTab === 'creations') {
        const { data, error } = await supabase
          .from('creations')
          .select('*, profiles(*)')
          .eq('creator_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setCreations(data || []);
      } else {
        const { data: likes, error } = await supabase
          .from('likes')
          .select('creation_id, creations(*, profiles(*))')
          .eq('user_id', user.id);

        if (error) throw error;
        setCreations(likes?.map(like => like.creations).filter(Boolean) as any || []);
      }
    } catch (error) {
      console.error('Error fetching creations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    if (!user) return;

    try {
      const { data: creationsData } = await supabase
        .from('creations')
        .select('likes_count, downloads_count')
        .eq('creator_id', user.id);

      const totalLikes = creationsData?.reduce((sum, c) => sum + c.likes_count, 0) || 0;
      const totalDownloads = creationsData?.reduce((sum, c) => sum + c.downloads_count, 0) || 0;

      setStats({
        totalLikes,
        totalDownloads,
        followers: profile?.followers_count || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">Vous devez être connecté</p>
          <button
            onClick={() => onNavigate('login')}
            className="px-6 py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700"
          >
            Se connecter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 h-48"></div>

      <div className="max-w-7xl mx-auto px-4 -mt-24 pb-12">
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6">
            <div className="flex items-center space-x-4 mb-4 md:mb-0">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center border-4 border-white shadow-lg">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="text-white text-3xl font-bold">
                    {profile.full_name.charAt(0)}
                  </span>
                )}
              </div>

              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <h1 className="text-3xl font-bold text-gray-900">
                    {profile.full_name}
                  </h1>
                  {profile.is_pro && (
                    <span className="px-3 py-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-full text-sm font-semibold">
                      PRO
                    </span>
                  )}
                </div>
                <p className="text-gray-600 capitalize">{profile.role}</p>
              </div>
            </div>

            <button
              onClick={() => onNavigate('settings')}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <Settings className="w-5 h-5" />
              <span>Paramètres</span>
            </button>
          </div>

          {profile.bio && (
            <p className="text-gray-700 mb-4">{profile.bio}</p>
          )}

          {profile.portfolio_url && (
            <a
              href={profile.portfolio_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 text-orange-600 hover:text-orange-700 mb-4"
            >
              <LinkIcon className="w-4 h-4" />
              <span>Portfolio</span>
            </a>
          )}

          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-200">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 text-2xl font-bold text-gray-900 mb-1">
                <Heart className="w-6 h-6 text-orange-600" />
                <span>{stats.totalLikes}</span>
              </div>
              <p className="text-gray-600 text-sm">J'aime</p>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 text-2xl font-bold text-gray-900 mb-1">
                <Download className="w-6 h-6 text-orange-600" />
                <span>{stats.totalDownloads}</span>
              </div>
              <p className="text-gray-600 text-sm">Téléchargements</p>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 text-2xl font-bold text-gray-900 mb-1">
                <Users className="w-6 h-6 text-orange-600" />
                <span>{stats.followers}</span>
              </div>
              <p className="text-gray-600 text-sm">Abonnés</p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex space-x-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('creations')}
              className={`pb-4 px-4 font-semibold transition-colors ${
                activeTab === 'creations'
                  ? 'border-b-2 border-orange-600 text-orange-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Mes créations ({creations.length})
            </button>
            <button
              onClick={() => setActiveTab('liked')}
              className={`pb-4 px-4 font-semibold transition-colors ${
                activeTab === 'liked'
                  ? 'border-b-2 border-orange-600 text-orange-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Créations aimées
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
          </div>
        ) : creations.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <p className="text-xl text-gray-600 mb-4">
              {activeTab === 'creations'
                ? 'Vous n\'avez pas encore de créations'
                : 'Vous n\'avez pas encore aimé de créations'}
            </p>
            {activeTab === 'creations' && (
              <button
                onClick={() => onNavigate('upload')}
                className="px-6 py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700"
              >
                Publier ma première création
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {creations.map((creation) => (
              <CreationCard
                key={creation.id}
                creation={creation}
                onView={() => onNavigate('creation', creation)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
