import { useState, useEffect } from 'react';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import { supabase, Creation } from '../lib/supabase';
import { CreationCard } from '../components/CreationCard';
import { useAuth } from '../contexts/AuthContext';

type ExplorePageProps = {
  onNavigate: (page: string, data?: any) => void;
};

export function ExplorePage({ onNavigate }: ExplorePageProps) {
  const { user } = useAuth();
  const [creations, setCreations] = useState<Creation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSoftware, setSelectedSoftware] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('recent');
  const [likedCreations, setLikedCreations] = useState<Set<string>>(new Set());

  const categories = [
    { value: 'all', label: 'Tout' },
    { value: 'ui-ux', label: 'UI/UX' },
    { value: 'illustration', label: 'Illustration' },
    { value: 'print', label: 'Print' },
    { value: 'templates', label: 'Templates' },
    { value: 'web', label: 'Web' },
    { value: 'branding', label: 'Branding' },
  ];

  const software = [
    { value: 'all', label: 'Tous' },
    { value: 'figma', label: 'Figma' },
    { value: 'photoshop', label: 'Photoshop' },
    { value: 'illustrator', label: 'Illustrator' },
    { value: 'canva', label: 'Canva' },
    { value: 'sketch', label: 'Sketch' },
  ];

  useEffect(() => {
    fetchCreations();
    if (user) {
      fetchLikedCreations();
    }
  }, [selectedCategory, selectedSoftware, sortBy, user]);

  const fetchCreations = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('creations')
        .select('*, profiles(*)')
        .eq('is_approved', true);

      if (selectedCategory !== 'all') {
        query = query.eq('category', selectedCategory);
      }

      if (selectedSoftware !== 'all') {
        query = query.eq('software', selectedSoftware);
      }

      if (sortBy === 'recent') {
        query = query.order('created_at', { ascending: false });
      } else if (sortBy === 'popular') {
        query = query.order('likes_count', { ascending: false });
      } else if (sortBy === 'price_low') {
        query = query.order('price', { ascending: true });
      } else if (sortBy === 'price_high') {
        query = query.order('price', { ascending: false });
      }

      const { data, error } = await query.limit(50);

      if (error) throw error;
      setCreations(data || []);
    } catch (error) {
      console.error('Error fetching creations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLikedCreations = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('likes')
        .select('creation_id')
        .eq('user_id', user.id);

      if (error) throw error;
      setLikedCreations(new Set(data?.map(like => like.creation_id) || []));
    } catch (error) {
      console.error('Error fetching liked creations:', error);
    }
  };

  const handleLike = async (creationId: string) => {
    if (!user) {
      onNavigate('login');
      return;
    }

    const isLiked = likedCreations.has(creationId);

    try {
      if (isLiked) {
        await supabase
          .from('likes')
          .delete()
          .eq('user_id', user.id)
          .eq('creation_id', creationId);

        setLikedCreations(prev => {
          const newSet = new Set(prev);
          newSet.delete(creationId);
          return newSet;
        });
      } else {
        await supabase
          .from('likes')
          .insert({ user_id: user.id, creation_id: creationId });

        setLikedCreations(prev => new Set(prev).add(creationId));
      }

      fetchCreations();
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const filteredCreations = creations.filter(creation =>
    creation.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    creation.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    creation.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Explorer les créations
          </h1>
          <p className="text-gray-600">
            Découvrez {creations.length} créations exceptionnelles
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher par titre, description ou tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white"
              >
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>

              <select
                value={selectedSoftware}
                onChange={(e) => setSelectedSoftware(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white"
              >
                {software.map(soft => (
                  <option key={soft.value} value={soft.value}>
                    {soft.label}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white"
              >
                <option value="recent">Plus récent</option>
                <option value="popular">Plus populaire</option>
                <option value="price_low">Prix croissant</option>
                <option value="price_high">Prix décroissant</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
            <p className="text-gray-600 mt-4">Chargement des créations...</p>
          </div>
        ) : filteredCreations.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-gray-600">Aucune création trouvée</p>
            <p className="text-gray-500 mt-2">Essayez de modifier vos filtres</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCreations.map((creation) => (
              <CreationCard
                key={creation.id}
                creation={creation}
                onLike={() => handleLike(creation.id)}
                onView={() => onNavigate('creation', creation)}
                isLiked={likedCreations.has(creation.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
