
export interface CadetEnrollment {
  id: string;
  regimentalNo?: string;
  fullName: string;
  email: string;
  phone: string;
  aadhaarNumber: string;
  collegeId?: string;
  dob: string;
  gender: 'male' | 'female' | 'other';
  bloodGroup: string;
  address: string;
  nccYear: '1st Year' | '2nd Year' | '3rd Year';
  documents: {
    photo: string; // Base64 or filename
    aadhaarCard: string;
    passbook: string;
    collegeIdCard: string;
    certificate10th: string;
    certificate12th: string;
  };
  enrollmentDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'archived';
  archiveReason?: string;
  archiveDate?: string;
}

export interface AttendanceRecord {
  date: string;
  cadetId: string;
  fullName: string;
  regimentalNo: string;
  nccYear: string; // Added to track year-wise presence in logs
  status: 'Present' | 'Absent';
}

export interface NavItem {
  label: string;
  href: string;
}
