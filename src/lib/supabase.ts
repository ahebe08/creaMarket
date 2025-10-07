import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  role: 'client' | 'creative' | 'both';
  full_name: string;
  bio: string;
  avatar_url: string | null;
  portfolio_url: string | null;
  is_pro: boolean;
  pro_expires_at: string | null;
  whatsapp_number: string | null;
  followers_count: number;
  created_at: string;
};

export type Creation = {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  price: number;
  license_type: 'personal' | 'commercial' | 'extended';
  file_url: string;
  preview_url: string;
  file_format: string;
  file_size: number;
  software: string;
  category: string;
  tags: string[];
  likes_count: number;
  downloads_count: number;
  is_approved: boolean;
  created_at: string;
  profiles?: Profile;
};

export type Transaction = {
  id: string;
  buyer_id: string;
  seller_id: string;
  creation_id: string;
  amount: number;
  payment_method: 'orange' | 'mtn' | 'moov' | 'wave' | 'visa';
  status: 'pending' | 'completed' | 'refunded' | 'disputed';
  transaction_ref: string;
  escrow_released: boolean;
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: 'new_creation' | 'new_follower' | 'like' | 'purchase' | 'message';
  content: string;
  related_id: string | null;
  is_read: boolean;
  created_at: string;
};
