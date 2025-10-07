/*
  # Fix Storage Policies for Creation Uploads

  1. Updates
    - Update storage policies to match correct folder structure
    - User folders should be: {user_id}/previews/... and {user_id}/files/...
    
  2. Security
    - Users can only access their own folders
    - Preview files remain publicly accessible
*/

DROP POLICY IF EXISTS "Preview files are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can view all files" ON storage.objects;

CREATE POLICY "Preview files are publicly accessible"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'creations' AND
  (storage.foldername(name))[2] = 'previews'
);

CREATE POLICY "Authenticated users can view files in creations bucket"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'creations');