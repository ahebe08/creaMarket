import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Creation } from '../lib/supabase';
import { Heart, Download, Share2, ShoppingCart, User, ExternalLink, Calendar } from 'lucide-react';

type CreationDetailPageProps = {
  creation: Creation;
  onNavigate: (page: string, data?: any) => void;
};

export function CreationDetailPage({ creation, onNavigate }: CreationDetailPageProps) {
  const { user, profile } = useAuth();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'orange' | 'mtn' | 'moov' | 'wave' | 'visa'>('orange');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [processing, setProcessing] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleLike = async () => {
    if (!user) {
      onNavigate('login');
      return;
    }

    try {
      if (isLiked) {
        await supabase
          .from('likes')
          .delete()
          .eq('user_id', user.id)
          .eq('creation_id', creation.id);
        setIsLiked(false);
      } else {
        await supabase
          .from('likes')
          .insert({ user_id: user.id, creation_id: creation.id });
        setIsLiked(true);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handlePurchase = async () => {
    if (!user) {
      onNavigate('login');
      return;
    }

    setProcessing(true);

    try {
      const transactionRef = `CREA-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      const { error } = await supabase
        .from('transactions')
        .insert({
          buyer_id: user.id,
          seller_id: creation.creator_id,
          creation_id: creation.id,
          amount: creation.price,
          payment_method: selectedPaymentMethod,
          status: 'pending',
          transaction_ref: transactionRef,
        });

      if (error) throw error;

      await supabase
        .from('notifications')
        .insert({
          user_id: creation.creator_id,
          type: 'purchase',
          content: `${profile?.full_name} a acheté "${creation.title}"`,
          related_id: creation.id,
        });

      setShowPaymentModal(false);
      alert('Achat initié ! Vous recevrez un SMS pour confirmer le paiement.');
    } catch (error) {
      console.error('Error processing purchase:', error);
      alert('Erreur lors du traitement de l\'achat');
    } finally {
      setProcessing(false);
    }
  };

  const paymentMethods = [
    { value: 'orange', label: 'Orange Money', logo: '🟠' },
    { value: 'mtn', label: 'MTN Mobile Money', logo: '🟡' },
    { value: 'moov', label: 'Moov Money', logo: '🔵' },
    { value: 'wave', label: 'Wave', logo: '💙' },
    { value: 'visa', label: 'Carte VISA', logo: '💳' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-4">
              <img
                src={creation.preview_url || 'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg'}
                alt={creation.title}
                className="w-full aspect-[4/3] object-cover"
              />
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">À propos de cette création</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Format</span>
                  <span className="font-medium text-gray-900">.{creation.file_format}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Taille</span>
                  <span className="font-medium text-gray-900">
                    {(creation.file_size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Logiciel</span>
                  <span className="font-medium text-gray-900 capitalize">{creation.software}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Catégorie</span>
                  <span className="font-medium text-gray-900 capitalize">{creation.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Licence</span>
                  <span className="font-medium text-gray-900 capitalize">{creation.license_type}</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="bg-white rounded-xl shadow-sm p-8 mb-4">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {creation.title}
              </h1>

              <p className="text-gray-700 mb-6 leading-relaxed">
                {creation.description}
              </p>

              {creation.tags && creation.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {creation.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-200">
                <div className="text-4xl font-bold text-orange-600">
                  {formatPrice(creation.price)}
                </div>

                <div className="flex items-center space-x-4">
                  <button
                    onClick={handleLike}
                    className={`flex items-center space-x-1 ${
                      isLiked ? 'text-orange-600' : 'text-gray-600 hover:text-orange-600'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                    <span>{creation.likes_count}</span>
                  </button>

                  <div className="flex items-center space-x-1 text-gray-600">
                    <Download className="w-5 h-5" />
                    <span>{creation.downloads_count}</span>
                  </div>

                  <button className="text-gray-600 hover:text-orange-600">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <button
                onClick={() => setShowPaymentModal(true)}
                className="w-full py-4 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center justify-center space-x-2 mb-4"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Acheter maintenant</span>
              </button>

              {creation.profiles && (
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-sm font-semibold text-gray-600 mb-3">Créé par</h3>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                        <span className="text-white font-semibold">
                          {creation.profiles.full_name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-gray-900">
                            {creation.profiles.full_name}
                          </span>
                          {creation.profiles.is_pro && (
                            <span className="px-2 py-0.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded text-xs font-semibold">
                              PRO
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {creation.profiles.followers_count} abonnés
                        </p>
                      </div>
                    </div>

                    {creation.profiles.portfolio_url && (
                      <a
                        href={creation.profiles.portfolio_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-gray-600 hover:text-orange-600 transition-colors"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Finaliser l'achat
            </h2>

            <div className="mb-6">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mb-4">
                <span className="text-gray-700">{creation.title}</span>
                <span className="font-bold text-orange-600">{formatPrice(creation.price)}</span>
              </div>

              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Méthode de paiement
              </label>
              <div className="space-y-2">
                {paymentMethods.map((method) => (
                  <button
                    key={method.value}
                    onClick={() => setSelectedPaymentMethod(method.value as any)}
                    className={`w-full flex items-center justify-between p-3 border-2 rounded-lg transition-colors ${
                      selectedPaymentMethod === method.value
                        ? 'border-orange-600 bg-orange-50'
                        : 'border-gray-200 hover:border-orange-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{method.logo}</span>
                      <span className="font-medium text-gray-900">{method.label}</span>
                    </div>
                    {selectedPaymentMethod === method.value && (
                      <div className="w-5 h-5 bg-orange-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {selectedPaymentMethod !== 'visa' && (
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Numéro de téléphone
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+229 XX XX XX XX"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            )}

            <div className="flex space-x-3">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handlePurchase}
                disabled={processing}
                className="flex-1 py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {processing ? 'Traitement...' : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
