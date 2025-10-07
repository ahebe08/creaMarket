import { useState, useEffect } from 'react';
import { Search, TrendingUp, Users, Shield, Zap } from 'lucide-react';
import { supabase } from '../lib/supabase';

type HomePageProps = {
  onNavigate: (page: string) => void;
};

export function HomePage({ onNavigate }: HomePageProps) {
  const [categoryCounts, setCategoryCounts] = useState({
    'ui-ux': 0,
    'illustration': 0,
    'print': 0,
    'templates': 0,
    'web': 0,
  });

  useEffect(() => {
    fetchCategoryCounts();
  }, []);

  const fetchCategoryCounts = async () => {
    try {
      const categories = ['ui-ux', 'illustration', 'print', 'templates', 'web'];
      const counts: any = {};

      for (const category of categories) {
        const { count, error } = await supabase
          .from('creations')
          .select('*', { count: 'exact', head: true })
          .eq('category', category)
          .eq('is_approved', true);

        if (!error) {
          counts[category] = count || 0;
        }
      }

      setCategoryCounts(counts);
    } catch (error) {
      console.error('Error fetching category counts:', error);
    }
  };

  const formatCount = (count: number) => {
    if (count === 0) return '0';
    if (count < 10) return count.toString();
    if (count < 100) return `${count}+`;
    if (count < 1000) return `${Math.floor(count / 100) * 100}+`;
    return `${(count / 1000).toFixed(1)}k+`;
  };

  return (
    <div className="min-h-screen bg-white">
      <section className="relative bg-gradient-to-br from-orange-50 via-white to-orange-50 py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">
                CréaMarket
              </span>
              <span className="block text-gray-900">
                Marketplace pour Créatifs
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Achetez et vendez des créations numériques exceptionnelles. Des designs UI/UX aux templates Figma, tout est ici.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => onNavigate('explore')}
                className="px-8 py-4 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-all transform hover:scale-105 shadow-lg"
              >
                Explorer les créations
              </button>
              <button
                onClick={() => onNavigate('signup')}
                className="px-8 py-4 bg-white text-orange-600 border-2 border-orange-600 rounded-lg font-semibold hover:bg-orange-50 transition-all"
              >
                Commencer gratuitement
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Trouvez l'inspiration
              </h3>
              <p className="text-gray-600">
                Parcourez des milliers de créations de qualité professionnelle.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Achat instantané
              </h3>
              <p className="text-gray-600">
                Téléchargez immédiatement après l'achat avec Mobile Money ou VISA.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Paiement sécurisé
              </h3>
              <p className="text-gray-600">
                Transactions protégées par un système d'escrow pour votre sécurité.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Catégories populaires
            </h2>
            <p className="text-xl text-gray-600">
              Explorez par type de création
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { name: 'UI/UX Design', category: 'ui-ux', image: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg' },
              { name: 'Illustration', category: 'illustration', image: 'https://images.pexels.com/photos/1585325/pexels-photo-1585325.jpeg' },
              { name: 'Print Design', category: 'print', image: 'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg' },
              { name: 'Templates', category: 'templates', image: 'https://images.pexels.com/photos/326514/pexels-photo-326514.jpeg' },
              { name: 'Web Dev', category: 'web', image: 'https://images.pexels.com/photos/270348/pexels-photo-270348.jpeg' },
            ].map((cat, index) => (
              <button
                key={index}
                onClick={() => onNavigate('explore')}
                className="group relative aspect-square rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-4">
                  <h3 className="text-white font-semibold text-lg mb-1">
                    {cat.name}
                  </h3>
                  <p className="text-white/80 text-sm">
                    {formatCount(categoryCounts[cat.category as keyof typeof categoryCounts])} créations
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Passez au compte Pro
            </h2>
            <p className="text-xl text-gray-600">
              Débloquez tout le potentiel de CréaMarket
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Gratuit</h3>
              <p className="text-4xl font-bold text-gray-900 mb-6">0 FCFA</p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span className="text-gray-600">5 publications par mois</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span className="text-gray-600">Fonctionnalités de base</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span className="text-gray-600">Profil créatif</span>
                </li>
              </ul>
              <button className="w-full py-3 bg-gray-300 text-gray-500 rounded-lg font-semibold cursor-not-allowed">
                Plan actuel
              </button>
            </div>

            <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-8 rounded-2xl text-white shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-2xl font-bold">Pro</h3>
                <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-semibold">
                  Populaire
                </span>
              </div>
              <p className="text-4xl font-bold mb-1">3 000 FCFA</p>
              <p className="text-orange-100 mb-6">par mois</p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  <span>Publications illimitées</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  <span>Statistiques détaillées</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  <span>Contact WhatsApp direct</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  <span>Visibilité prioritaire</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  <span>Badge Pro</span>
                </li>
              </ul>
              <button
                onClick={() => onNavigate('signup')}
                className="w-full py-3 bg-white text-orange-600 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
              >
                Passer à Pro
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-gradient-to-br from-orange-600 to-orange-700 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">
            Prêt à commencer ?
          </h2>
          <p className="text-xl mb-8 text-orange-100">
            Rejoignez des milliers de créatifs sur CréaMarket
          </p>
          <button
            onClick={() => onNavigate('signup')}
            className="px-8 py-4 bg-white text-orange-600 rounded-lg font-semibold hover:bg-orange-50 transition-all transform hover:scale-105 shadow-xl"
          >
            Créer mon compte gratuitement
          </button>
        </div>
      </section>
    </div>
  );
}
