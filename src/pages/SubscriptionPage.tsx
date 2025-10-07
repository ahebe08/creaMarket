import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Check, Crown, Zap, TrendingUp, MessageCircle, Star } from 'lucide-react';

type SubscriptionPageProps = {
  onNavigate: (page: string) => void;
};

export function SubscriptionPage({ onNavigate }: SubscriptionPageProps) {
  const { user, profile, refreshProfile } = useAuth();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'orange' | 'mtn' | 'moov' | 'wave' | 'visa'>('orange');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleSubscribe = async () => {
    if (!user) {
      onNavigate('login');
      return;
    }

    setProcessing(true);

    try {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      const { error: subscriptionError } = await supabase
        .from('subscriptions')
        .insert({
          user_id: user.id,
          plan: 'pro',
          amount: 3000,
          status: 'active',
          starts_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
          payment_method: selectedPaymentMethod,
        });

      if (subscriptionError) throw subscriptionError;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          is_pro: true,
          pro_expires_at: expiresAt.toISOString(),
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      await refreshProfile();
      setShowPaymentModal(false);
      alert('Félicitations ! Vous êtes maintenant membre Pro 🎉');
      onNavigate('profile');
    } catch (error) {
      console.error('Error subscribing:', error);
      alert('Erreur lors de l\'activation du compte Pro');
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

  const features = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'Publications illimitées',
      description: 'Publiez autant de créations que vous voulez',
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Statistiques détaillées',
      description: 'Suivez vos performances en temps réel',
    },
    {
      icon: <MessageCircle className="w-6 h-6" />,
      title: 'Contact WhatsApp',
      description: 'Communication directe avec les clients',
    },
    {
      icon: <Star className="w-6 h-6" />,
      title: 'Visibilité prioritaire',
      description: 'Vos créations en tête des résultats',
    },
    {
      icon: <Crown className="w-6 h-6" />,
      title: 'Badge Pro exclusif',
      description: 'Montrez votre statut professionnel',
    },
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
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
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full mb-4">
            <Crown className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Passez à CréaMarket Pro
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Débloquez tout le potentiel de la plateforme et boostez votre activité créative
          </p>
        </div>

        {profile?.is_pro ? (
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-8 text-white text-center mb-8">
            <Crown className="w-16 h-16 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-2">Vous êtes Pro !</h2>
            <p className="text-orange-100 mb-4">
              Profitez de tous les avantages exclusifs
            </p>
            {profile.pro_expires_at && (
              <p className="text-sm text-orange-100">
                Expire le {new Date(profile.pro_expires_at).toLocaleDateString('fr-FR')}
              </p>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-8 text-white text-center">
              <div className="flex items-baseline justify-center mb-2">
                <span className="text-5xl font-bold">3 000</span>
                <span className="text-2xl ml-2">FCFA</span>
              </div>
              <p className="text-orange-100 text-lg">par mois</p>
            </div>

            <div className="p-8">
              <button
                onClick={() => setShowPaymentModal(true)}
                className="w-full py-4 bg-orange-600 text-white rounded-lg font-bold text-lg hover:bg-orange-700 transition-colors mb-6 shadow-lg"
              >
                Activer Pro maintenant
              </button>

              <div className="space-y-4">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-3">Plan Gratuit</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start">
                <Check className="w-5 h-5 text-green-600 mr-2 flex-shrink-0" />
                <span>5 publications par mois</span>
              </li>
              <li className="flex items-start">
                <Check className="w-5 h-5 text-green-600 mr-2 flex-shrink-0" />
                <span>Fonctionnalités de base</span>
              </li>
              <li className="flex items-start">
                <Check className="w-5 h-5 text-green-600 mr-2 flex-shrink-0" />
                <span>Profil créatif public</span>
              </li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 shadow-sm text-white">
            <h3 className="font-bold mb-3">Plan Pro</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start">
                <Check className="w-5 h-5 mr-2 flex-shrink-0" />
                <span>Tout du plan Gratuit</span>
              </li>
              <li className="flex items-start">
                <Check className="w-5 h-5 mr-2 flex-shrink-0" />
                <span>Publications illimitées</span>
              </li>
              <li className="flex items-start">
                <Check className="w-5 h-5 mr-2 flex-shrink-0" />
                <span>Statistiques avancées</span>
              </li>
              <li className="flex items-start">
                <Check className="w-5 h-5 mr-2 flex-shrink-0" />
                <span>Contact WhatsApp</span>
              </li>
              <li className="flex items-start">
                <Check className="w-5 h-5 mr-2 flex-shrink-0" />
                <span>Visibilité prioritaire</span>
              </li>
              <li className="flex items-start">
                <Check className="w-5 h-5 mr-2 flex-shrink-0" />
                <span>Badge Pro exclusif</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Activer CréaMarket Pro
            </h2>

            <div className="mb-6">
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg mb-4">
                <span className="font-semibold">Abonnement Pro mensuel</span>
                <span className="font-bold text-xl">3 000 FCFA</span>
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
                onClick={handleSubscribe}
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
