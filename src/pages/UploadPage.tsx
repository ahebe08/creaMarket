import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

type UploadPageProps = {
  onNavigate: (page: string) => void;
};

export function UploadPage({ onNavigate }: UploadPageProps) {
  const { user, profile } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [licenseType, setLicenseType] = useState<'personal' | 'commercial' | 'extended'>('personal');
  const [category, setCategory] = useState('ui-ux');
  const [software, setSoftware] = useState('figma');
  const [tags, setTags] = useState('');
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [mainFile, setMainFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories = [
    { value: 'ui-ux', label: 'UI/UX Design' },
    { value: 'illustration', label: 'Illustration' },
    { value: 'print', label: 'Print Design' },
    { value: 'templates', label: 'Templates' },
    { value: 'web', label: 'Web Development' },
    { value: 'branding', label: 'Branding' },
    { value: 'other', label: 'Autre' },
  ];

  const softwareOptions = [
    { value: 'figma', label: 'Figma' },
    { value: 'photoshop', label: 'Photoshop' },
    { value: 'illustrator', label: 'Illustrator' },
    { value: 'canva', label: 'Canva' },
    { value: 'sketch', label: 'Sketch' },
    { value: 'xd', label: 'Adobe XD' },
    { value: 'react', label: 'React' },
    { value: 'html-css', label: 'HTML/CSS' },
    { value: 'other', label: 'Autre' },
  ];

  const handlePreviewChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreviewFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleMainFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMainFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || !profile) {
      setError('Vous devez être connecté');
      return;
    }

    if (!previewFile || !mainFile) {
      setError('Veuillez sélectionner les fichiers requis');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const previewPath = `${user.id}/previews/${Date.now()}_${previewFile.name}`;
      const { error: previewUploadError } = await supabase.storage
        .from('creations')
        .upload(previewPath, previewFile);

      if (previewUploadError) throw previewUploadError;

      const mainPath = `${user.id}/files/${Date.now()}_${mainFile.name}`;
      const { error: mainUploadError } = await supabase.storage
        .from('creations')
        .upload(mainPath, mainFile);

      if (mainUploadError) throw mainUploadError;

      const { data: previewUrlData } = supabase.storage
        .from('creations')
        .getPublicUrl(previewPath);

      const { data: mainUrlData } = supabase.storage
        .from('creations')
        .getPublicUrl(mainPath);

      const tagsArray = tags.split(',').map(tag => tag.trim()).filter(Boolean);

      const { error: insertError } = await supabase
        .from('creations')
        .insert({
          creator_id: user.id,
          title,
          description,
          price: parseFloat(price),
          license_type: licenseType,
          file_url: mainUrlData.publicUrl,
          preview_url: previewUrlData.publicUrl,
          file_format: mainFile.name.split('.').pop() || '',
          file_size: mainFile.size,
          software,
          category,
          tags: tagsArray,
        });

      if (insertError) throw insertError;

      onNavigate('profile');
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue lors de la publication');
    } finally {
      setLoading(false);
    }
  };

  if (!user || !profile || (profile.role !== 'creative' && profile.role !== 'both')) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">
            Vous devez avoir un compte créatif pour publier
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Publier une création
          </h1>
          <p className="text-gray-600">
            Partagez votre travail avec la communauté
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Titre de la création *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Prix (FCFA) *
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  min="0"
                  step="100"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Type de licence *
                </label>
                <select
                  value={licenseType}
                  onChange={(e) => setLicenseType(e.target.value as any)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white"
                >
                  <option value="personal">Usage personnel</option>
                  <option value="commercial">Usage commercial</option>
                  <option value="extended">Licence étendue</option>
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Catégorie *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white"
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Logiciel utilisé *
                </label>
                <select
                  value={software}
                  onChange={(e) => setSoftware(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white"
                >
                  {softwareOptions.map(soft => (
                    <option key={soft.value} value={soft.value}>{soft.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tags (séparés par des virgules)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="design, ui, mobile, app"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Image de prévisualisation * (PNG, JPG)
              </label>
              <div className="mt-2">
                {previewUrl ? (
                  <div className="relative">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewFile(null);
                        setPreviewUrl('');
                      }}
                      className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-orange-500 transition-colors">
                    <ImageIcon className="w-12 h-12 text-gray-400 mb-2" />
                    <span className="text-gray-600">Cliquez pour sélectionner</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePreviewChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Fichier principal * (.psd, .ai, .fig, .sketch, etc.)
              </label>
              <div className="mt-2">
                {mainFile ? (
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">{mainFile.name}</span>
                    <button
                      type="button"
                      onClick={() => setMainFile(null)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-orange-500 transition-colors">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-gray-600">Cliquez pour sélectionner</span>
                    <input
                      type="file"
                      onChange={handleMainFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-6">
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Publication...' : 'Publier'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
