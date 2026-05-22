import { supabase } from './supabase';
import { CadetEnrollment } from '../types';

export interface SupabaseEnrollment {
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
  regimental_no?: string;
  documents: {
    photo?: string;
    aadhaar_card?: string;
    passbook?: string;
    college_id_card?: string;
    certificate_10th?: string;
    certificate_12th?: string;
  };
  status: 'pending' | 'approved' | 'rejected' | 'archived';
  created_at?: string;
  updated_at?: string;
}

// Convert CadetEnrollment to Supabase format
const toSupabaseFormat = (enrollment: CadetEnrollment, userId?: string): Partial<SupabaseEnrollment> => {
  return {
    id: enrollment.id,
    user_id: userId || 'demo-user-id', // Use actual user ID or demo
    full_name: enrollment.fullName,
    email: enrollment.email,
    phone: enrollment.phone,
    aadhaar_number: enrollment.aadhaarNumber,
    college_id: enrollment.collegeId,
    dob: enrollment.dob,
    gender: enrollment.gender,
    blood_group: enrollment.bloodGroup,
    address: enrollment.address,
    ncc_year: enrollment.nccYear,
    regimental_no: enrollment.regimentalNo,
    documents: {
      photo: enrollment.documents.photo,
      aadhaar_card: enrollment.documents.aadhaarCard,
      passbook: enrollment.documents.passbook,
      college_id_card: enrollment.documents.collegeIdCard,
      certificate_10th: enrollment.documents.certificate10th,
      certificate_12th: enrollment.documents.certificate12th,
    },
    status: enrollment.status,
  };
};

// Convert Supabase format to CadetEnrollment
const fromSupabaseFormat = (data: SupabaseEnrollment): CadetEnrollment => {
  return {
    id: data.id,
    regimentalNo: data.regimental_no,
    fullName: data.full_name,
    email: data.email,
    phone: data.phone,
    aadhaarNumber: data.aadhaar_number,
    collegeId: data.college_id,
    dob: data.dob,
    gender: data.gender,
    bloodGroup: data.blood_group,
    address: data.address,
    nccYear: data.ncc_year,
    documents: {
      photo: data.documents.photo || '',
      aadhaarCard: data.documents.aadhaar_card || '',
      passbook: data.documents.passbook || '',
      collegeIdCard: data.documents.college_id_card || '',
      certificate10th: data.documents.certificate_10th || '',
      certificate12th: data.documents.certificate_12th || '',
    },
    enrollmentDate: data.created_at || new Date().toISOString(),
    status: data.status,
  };
};

// Create new enrollment
export const createEnrollment = async (enrollment: CadetEnrollment, userId?: string): Promise<{ success: boolean; error?: any }> => {
  try {
    const supabaseData = toSupabaseFormat(enrollment, userId);
    
    const { data, error } = await supabase
      .from('enrollments')
      .insert([supabaseData])
      .select()
      .single();

    if (error) {
      console.error('Supabase enrollment creation error:', error);
      return { success: false, error };
    }

    console.log('Enrollment saved to Supabase:', data);
    return { success: true };
  } catch (error) {
    console.error('Error creating enrollment:', error);
    return { success: false, error };
  }
};

// Get all enrollments
export const getAllEnrollments = async (): Promise<{ success: boolean; data?: CadetEnrollment[]; error?: any }> => {
  try {
    const { data, error } = await supabase
      .from('enrollments')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase fetch error:', error);
      return { success: false, error };
    }

    const enrollments = data.map(fromSupabaseFormat);
    return { success: true, data: enrollments };
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    return { success: false, error };
  }
};

// Get enrollments by user email
export const getEnrollmentsByEmail = async (email: string): Promise<{ success: boolean; data?: CadetEnrollment[]; error?: any }> => {
  try {
    const { data, error } = await supabase
      .from('enrollments')
      .select('*')
      .eq('email', email)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase fetch error:', error);
      return { success: false, error };
    }

    const enrollments = data.map(fromSupabaseFormat);
    return { success: true, data: enrollments };
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    return { success: false, error };
  }
};

// Update enrollment status
export const updateEnrollmentStatus = async (
  id: string, 
  status: 'approved' | 'rejected' | 'archived'
): Promise<{ success: boolean; error?: any }> => {
  try {
    const { data, error } = await supabase
      .from('enrollments')
      .update({ 
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Supabase update error:', error);
      return { success: false, error };
    }

    console.log('Enrollment status updated in Supabase:', data);
    return { success: true };
  } catch (error) {
    console.error('Error updating enrollment:', error);
    return { success: false, error };
  }
};

// Delete enrollment
export const deleteEnrollment = async (id: string): Promise<{ success: boolean; error?: any }> => {
  try {
    const { error } = await supabase
      .from('enrollments')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Supabase delete error:', error);
      return { success: false, error };
    }

    console.log('Enrollment deleted from Supabase');
    return { success: true };
  } catch (error) {
    console.error('Error deleting enrollment:', error);
    return { success: false, error };
  }
};

// Sync localStorage with Supabase
export const syncEnrollments = async (): Promise<{ success: boolean; data?: CadetEnrollment[]; error?: any }> => {
  try {
    // Get from Supabase
    const result = await getAllEnrollments();
    
    if (result.success && result.data) {
      // Update localStorage
      localStorage.setItem('ncc_enrollments', JSON.stringify(result.data));
      return { success: true, data: result.data };
    }
    
    return result;
  } catch (error) {
    console.error('Error syncing enrollments:', error);
    return { success: false, error };
  }
};
