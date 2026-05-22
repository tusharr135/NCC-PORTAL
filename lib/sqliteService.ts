import { CadetEnrollment, AttendanceRecord } from '../types';
import { enrollmentOperations, attendanceOperations, userOperations } from './sqlite';

// Convert database row to CadetEnrollment
const toCadetEnrollment = (row: any): CadetEnrollment => {
  const documents = JSON.parse(row.documents || '{}');
  return {
    id: row.id,
    regimentalNo: row.regimental_no,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    aadhaarNumber: row.aadhaar_number,
    collegeId: row.college_id,
    dob: row.dob,
    gender: row.gender,
    bloodGroup: row.blood_group,
    address: row.address,
    nccYear: row.ncc_year,
    documents: {
      photo: documents.photo || '',
      aadhaarCard: documents.aadhaar_card || '',
      passbook: documents.passbook || '',
      collegeIdCard: documents.college_id_card || '',
      certificate10th: documents.certificate_10th || '',
      certificate12th: documents.certificate_12th || '',
    },
    enrollmentDate: row.created_at,
    status: row.status,
  };
};

// Convert CadetEnrollment to database format
const fromCadetEnrollment = (enrollment: CadetEnrollment, userId?: string) => ({
  id: enrollment.id,
  user_id: userId || 'demo-user-id',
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
  documents: JSON.stringify({
    photo: enrollment.documents.photo,
    aadhaar_card: enrollment.documents.aadhaarCard,
    passbook: enrollment.documents.passbook,
    college_id_card: enrollment.documents.collegeIdCard,
    certificate_10th: enrollment.documents.certificate10th,
    certificate_12th: enrollment.documents.certificate12th,
  }),
  status: enrollment.status,
});

// Enrollment Services
export const createEnrollment = async (
  enrollment: CadetEnrollment, 
  userId?: string
): Promise<{ success: boolean; error?: any }> => {
  try {
    const data = fromCadetEnrollment(enrollment, userId);
    enrollmentOperations.create(data);
    console.log('Enrollment saved to SQLite:', enrollment.id);
    return { success: true };
  } catch (error) {
    console.error('SQLite enrollment creation error:', error);
    return { success: false, error };
  }
};

export const getAllEnrollments = async (): Promise<{ 
  success: boolean; 
  data?: CadetEnrollment[]; 
  error?: any 
}> => {
  try {
    const rows = enrollmentOperations.getAll();
    const enrollments = rows.map(toCadetEnrollment);
    return { success: true, data: enrollments };
  } catch (error) {
    console.error('SQLite fetch error:', error);
    return { success: false, error };
  }
};

export const getEnrollmentsByEmail = async (
  email: string
): Promise<{ success: boolean; data?: CadetEnrollment[]; error?: any }> => {
  try {
    const rows = enrollmentOperations.getByEmail(email);
    const enrollments = rows.map(toCadetEnrollment);
    return { success: true, data: enrollments };
  } catch (error) {
    console.error('SQLite fetch error:', error);
    return { success: false, error };
  }
};

export const updateEnrollmentStatus = async (
  id: string,
  status: 'approved' | 'rejected' | 'archived'
): Promise<{ success: boolean; error?: any }> => {
  try {
    enrollmentOperations.updateStatus(id, status);
    console.log('Enrollment status updated in SQLite:', id, status);
    return { success: true };
  } catch (error) {
    console.error('SQLite update error:', error);
    return { success: false, error };
  }
};

export const deleteEnrollment = async (id: string): Promise<{ success: boolean; error?: any }> => {
  try {
    enrollmentOperations.delete(id);
    console.log('Enrollment deleted from SQLite:', id);
    return { success: true };
  } catch (error) {
    console.error('SQLite delete error:', error);
    return { success: false, error };
  }
};

// Attendance Services
export const saveAttendance = async (
  records: AttendanceRecord[]
): Promise<{ success: boolean; error?: any }> => {
  try {
    // Get unique date from records
    const date = records[0]?.date;
    if (date) {
      // Delete existing records for this date
      attendanceOperations.deleteByDate(date);
    }

    // Insert new records
    for (const record of records) {
      attendanceOperations.create({
        date: record.date,
        cadet_id: record.cadetId,
        full_name: record.fullName,
        regimental_no: record.regimentalNo,
        ncc_year: record.nccYear,
        status: record.status,
      });
    }

    console.log('Attendance saved to SQLite:', records.length, 'records');
    return { success: true };
  } catch (error) {
    console.error('SQLite attendance save error:', error);
    return { success: false, error };
  }
};

export const getAttendanceByDate = async (
  date: string
): Promise<{ success: boolean; data?: AttendanceRecord[]; error?: any }> => {
  try {
    const rows = attendanceOperations.getByDate(date);
    const records: AttendanceRecord[] = rows.map((row: any) => ({
      date: row.date,
      cadetId: row.cadet_id,
      fullName: row.full_name,
      regimentalNo: row.regimental_no,
      nccYear: row.ncc_year,
      status: row.status,
    }));
    return { success: true, data: records };
  } catch (error) {
    console.error('SQLite attendance fetch error:', error);
    return { success: false, error };
  }
};

export const getAllAttendance = async (): Promise<{ 
  success: boolean; 
  data?: AttendanceRecord[]; 
  error?: any 
}> => {
  try {
    const rows = attendanceOperations.getAll();
    const records: AttendanceRecord[] = rows.map((row: any) => ({
      date: row.date,
      cadetId: row.cadet_id,
      fullName: row.full_name,
      regimentalNo: row.regimental_no,
      nccYear: row.ncc_year,
      status: row.status,
    }));
    return { success: true, data: records };
  } catch (error) {
    console.error('SQLite attendance fetch error:', error);
    return { success: false, error };
  }
};

// User Services
export const createUser = async (user: {
  id: string;
  email: string;
  full_name: string;
  password_hash?: string;
  role?: string;
}): Promise<{ success: boolean; error?: any }> => {
  try {
    userOperations.create(user);
    console.log('User created in SQLite:', user.email);
    return { success: true };
  } catch (error) {
    console.error('SQLite user creation error:', error);
    return { success: false, error };
  }
};

export const findUserByEmail = async (
  email: string
): Promise<{ success: boolean; data?: any; error?: any }> => {
  try {
    const user = userOperations.findByEmail(email);
    return { success: true, data: user };
  } catch (error) {
    console.error('SQLite user fetch error:', error);
    return { success: false, error };
  }
};

export const findUserById = async (
  id: string
): Promise<{ success: boolean; data?: any; error?: any }> => {
  try {
    const user = userOperations.findById(id);
    return { success: true, data: user };
  } catch (error) {
    console.error('SQLite user fetch error:', error);
    return { success: false, error };
  }
};

// Sync with localStorage (for migration)
export const syncFromLocalStorage = async (): Promise<{ 
  success: boolean; 
  message?: string; 
  error?: any 
}> => {
  try {
    // This is a server-side function, localStorage is client-side
    // Use this after client sends data
    return { success: true, message: 'Use client-side sync function' };
  } catch (error) {
    return { success: false, error };
  }
};

export default {
  createEnrollment,
  getAllEnrollments,
  getEnrollmentsByEmail,
  updateEnrollmentStatus,
  deleteEnrollment,
  saveAttendance,
  getAttendanceByDate,
  getAllAttendance,
  createUser,
  findUserByEmail,
  findUserById,
};
