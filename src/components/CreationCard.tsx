import { Heart, Download, Eye } from 'lucide-react';
import { Creation } from '../lib/supabase';

type CreationCardProps = {
  creation: Creation;
  onLike?: () => void;
  onView: () => void;
  isLiked?: boolean;
};

export function CreationCard({ creation, onLike, onView, isLiked }: CreationCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="group relative bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100">
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={creation.preview_url || 'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg'}
          alt={creation.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
            <button
              onClick={onView}
              className="flex items-center space-x-2 px-4 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span className="font-medium">Voir</span>
            </button>
            {onLike && (
              <button
                onClick={onLike}
                className={`p-2 rounded-lg transition-colors ${
                  isLiked
                    ? 'bg-orange-600 text-white'
                    : 'bg-white text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
            {creation.title}
          </h3>
          <span className="text-lg font-bold text-orange-600 whitespace-nowrap ml-2">
            {formatPrice(creation.price)}
          </span>
        </div>

        <p className="text-sm text-gray-600 line-clamp-2 mb-3">
          {creation.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <Heart className="w-4 h-4" />
            <span>{creation.likes_count}</span>
          </div>
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <Download className="w-4 h-4" />
            <span>{creation.downloads_count}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-1 text-xs font-medium bg-orange-50 text-orange-700 rounded">
              {creation.software}
            </span>
          </div>
        </div>

        {creation.profiles && (
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
              <span className="text-white text-sm font-semibold">
                {creation.profiles.full_name.charAt(0)}
              </span>
            </div>
            <span className="text-sm font-medium text-gray-700">
              {creation.profiles.full_name}
            </span>
            {creation.profiles.is_pro && (
              <span className="px-2 py-0.5 text-xs font-medium bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded">
                PRO
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
