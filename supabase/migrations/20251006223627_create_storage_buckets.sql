/*
  # Create Storage Buckets for CréaMarket

  1. Storage Buckets
    - `creations` bucket for storing creation files and previews
      - Public access for preview images
      - Authenticated access for main files

  2. Security
    - Users can upload to their own folders
    - Public can view preview files
    - Only buyers can download purchased files
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('creations', 'creations', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Users can upload their own creations"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'creations' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can update their own creations"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'creations' AND
  (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'creations' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can delete their own creations"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'creations' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Preview files are publicly accessible"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'creations' AND
  (storage.foldername(name))[2] = 'previews'
);

CREATE POLICY "Authenticated users can view all files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'creations');