/*
  # CréaMarket Database Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, references auth.users)
      - `role` (text: 'client', 'creative', 'both')
      - `full_name` (text)
      - `bio` (text)
      - `avatar_url` (text)
      - `portfolio_url` (text)
      - `is_pro` (boolean)
      - `pro_expires_at` (timestamptz)
      - `whatsapp_number` (text)
      - `followers_count` (integer)
      - `created_at` (timestamptz)
      
    - `creations`
      - `id` (uuid, primary key)
      - `creator_id` (uuid, references profiles)
      - `title` (text)
      - `description` (text)
      - `price` (decimal)
      - `license_type` (text: 'personal', 'commercial', 'extended')
      - `file_url` (text)
      - `preview_url` (text)
      - `file_format` (text)
      - `file_size` (integer)
      - `software` (text: 'photoshop', 'illustrator', 'figma', 'canva', etc.)
      - `category` (text: 'ui-ux', 'illustration', 'print', 'templates', 'web')
      - `tags` (text[])
      - `likes_count` (integer)
      - `downloads_count` (integer)
      - `is_approved` (boolean)
      - `created_at` (timestamptz)
      
    - `transactions`
      - `id` (uuid, primary key)
      - `buyer_id` (uuid, references profiles)
      - `seller_id` (uuid, references profiles)
      - `creation_id` (uuid, references creations)
      - `amount` (decimal)
      - `payment_method` (text: 'orange', 'mtn', 'moov', 'wave', 'visa')
      - `status` (text: 'pending', 'completed', 'refunded', 'disputed')
      - `transaction_ref` (text)
      - `escrow_released` (boolean)
      - `created_at` (timestamptz)
      
    - `likes`
      - `user_id` (uuid, references profiles)
      - `creation_id` (uuid, references creations)
      - `created_at` (timestamptz)
      - Primary key: (user_id, creation_id)
      
    - `follows`
      - `follower_id` (uuid, references profiles)
      - `following_id` (uuid, references profiles)
      - `created_at` (timestamptz)
      - Primary key: (follower_id, following_id)
      
    - `notifications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `type` (text: 'new_creation', 'new_follower', 'like', 'purchase', 'message')
      - `content` (text)
      - `related_id` (uuid)
      - `is_read` (boolean)
      - `created_at` (timestamptz)
      
    - `subscriptions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `plan` (text: 'free', 'pro')
      - `amount` (decimal)
      - `status` (text: 'active', 'cancelled', 'expired')
      - `starts_at` (timestamptz)
      - `expires_at` (timestamptz)
      - `payment_method` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Implement role-based access control
    - Secure file access and transactions
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'creative', 'both')),
  full_name text NOT NULL,
  bio text DEFAULT '',
  avatar_url text,
  portfolio_url text,
  is_pro boolean DEFAULT false,
  pro_expires_at timestamptz,
  whatsapp_number text,
  followers_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create creations table
CREATE TABLE IF NOT EXISTS creations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  price decimal(10,2) NOT NULL CHECK (price >= 0),
  license_type text NOT NULL DEFAULT 'personal' CHECK (license_type IN ('personal', 'commercial', 'extended')),
  file_url text NOT NULL,
  preview_url text NOT NULL,
  file_format text NOT NULL,
  file_size integer NOT NULL,
  software text NOT NULL CHECK (software IN ('photoshop', 'illustrator', 'figma', 'canva', 'sketch', 'xd', 'react', 'html-css', 'other')),
  category text NOT NULL CHECK (category IN ('ui-ux', 'illustration', 'print', 'templates', 'web', 'branding', 'other')),
  tags text[] DEFAULT '{}',
  likes_count integer DEFAULT 0,
  downloads_count integer DEFAULT 0,
  is_approved boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE creations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Approved creations are viewable by everyone"
  ON creations FOR SELECT
  USING (is_approved = true);

CREATE POLICY "Creators can view their own creations"
  ON creations FOR SELECT
  TO authenticated
  USING (auth.uid() = creator_id);

CREATE POLICY "Authenticated users can create creations"
  ON creations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their own creations"
  ON creations FOR UPDATE
  TO authenticated
  USING (auth.uid() = creator_id)
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can delete their own creations"
  ON creations FOR DELETE
  TO authenticated
  USING (auth.uid() = creator_id);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  creation_id uuid NOT NULL REFERENCES creations(id) ON DELETE CASCADE,
  amount decimal(10,2) NOT NULL,
  payment_method text NOT NULL CHECK (payment_method IN ('orange', 'mtn', 'moov', 'wave', 'visa')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'refunded', 'disputed')),
  transaction_ref text UNIQUE,
  escrow_released boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Users can create transactions as buyers"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = buyer_id);

-- Create likes table
CREATE TABLE IF NOT EXISTS likes (
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  creation_id uuid NOT NULL REFERENCES creations(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, creation_id)
);

ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view likes"
  ON likes FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can like creations"
  ON likes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike creations"
  ON likes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create follows table
CREATE TABLE IF NOT EXISTS follows (
  follower_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  following_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (follower_id, following_id),
  CHECK (follower_id != following_id)
);

ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view follows"
  ON follows FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can follow others"
  ON follows FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow others"
  ON follows FOR DELETE
  TO authenticated
  USING (auth.uid() = follower_id);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('new_creation', 'new_follower', 'like', 'purchase', 'message')),
  content text NOT NULL,
  related_id uuid,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro')),
  amount decimal(10,2) DEFAULT 0,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
  starts_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  payment_method text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subscriptions"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_creations_creator_id ON creations(creator_id);
CREATE INDEX IF NOT EXISTS idx_creations_category ON creations(category);
CREATE INDEX IF NOT EXISTS idx_creations_software ON creations(software);
CREATE INDEX IF NOT EXISTS idx_creations_created_at ON creations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_buyer_id ON transactions(buyer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_seller_id ON transactions(seller_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

-- Create function to update followers count
CREATE OR REPLACE FUNCTION update_followers_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE profiles SET followers_count = followers_count + 1 WHERE id = NEW.following_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE profiles SET followers_count = followers_count - 1 WHERE id = OLD.following_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_followers_count_trigger
AFTER INSERT OR DELETE ON follows
FOR EACH ROW EXECUTE FUNCTION update_followers_count();

-- Create function to update likes count
CREATE OR REPLACE FUNCTION update_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE creations SET likes_count = likes_count + 1 WHERE id = NEW.creation_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE creations SET likes_count = likes_count - 1 WHERE id = OLD.creation_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_likes_count_trigger
AFTER INSERT OR DELETE ON likes
FOR EACH ROW EXECUTE FUNCTION update_likes_count();