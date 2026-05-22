import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// Database types
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'user' | 'admin';
  created_at: string;
}

export interface Enrollment {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  aadhaar_number: string;
  college_id?: string;
  dob: string;
  gender: 'male' | 'female' | 'other';
  blood_group: string;
  address: string;
  ncc_year: '1st Year' | '2nd Year' | '3rd Year';
  status: 'pending' | 'approved' | 'rejected' | 'archived';
  created_at: string;
  updated_at: string;
}
