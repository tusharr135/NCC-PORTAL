
import React, { useState, useEffect } from 'react';
import { Upload, FileText, ArrowLeft, Save, ShieldAlert, CheckCircle, Home, User, Search, Calendar } from 'lucide-react';
import { CadetEnrollment } from '../types';

interface EnrollmentFormProps {
  existingEnrollments: CadetEnrollment[];
  onSubmit: (data: CadetEnrollment) => Promise<void>;
  onCancel: () => void;
  currentUser?: any;
}

export const EnrollmentForm: React.FC<EnrollmentFormProps> = ({ existingEnrollments, onSubmit, onCancel, currentUser }) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    aadhaarNumber: '',
    collegeId: '',
    dob: '',
    gender: 'male' as 'male' | 'female' | 'other',
    bloodGroup: '',
    address: '',
    nccYear: '1st Year' as '1st Year' | '2nd Year' | '3rd Year',
  });

  const [files, setFiles] = useState<{ [key: string]: string }>({});
  const [errors, setErrors] = useState<string[]>([]);

  // Pre-fill form with user data if available
  useEffect(() => {
    if (currentUser && currentUser.fullName && currentUser.email) {
      setFormData(prev => ({
        ...prev,
        fullName: currentUser.fullName,
        email: currentUser.email,
      }));
    }
  }, [currentUser]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let sanitizedValue = value;

    if (name === 'aadhaarNumber') sanitizedValue = value.replace(/\D/g, '').slice(0, 12);
    else if (name === 'collegeId') sanitizedValue = value.toUpperCase().slice(0, 15);
    else if (name === 'phone') sanitizedValue = value.replace(/\D/g, '').slice(0, 10);
    else if (name === 'fullName') sanitizedValue = value.slice(0, 40);

    setFormData(prev => ({ ...prev, [name]: sanitizedValue }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        setErrors([`File "${file.name}" is too large. Maximum allowed size is 3 MB.`]);
        e.target.value = '';
        return;
      }
      setErrors([]);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setFiles(prev => ({ ...prev, [fieldName]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors: string[] = [];
    
    if (formData.fullName.length === 0) newErrors.push("Name is required.");
    if (formData.aadhaarNumber.length !== 12) newErrors.push("Aadhaar Number must be exactly 12 digits.");
    if (formData.phone.length !== 10) newErrors.push("Phone Number must be exactly 10 digits.");
    
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(formData.email)) newErrors.push("Please enter a valid email address.");

    const requiredFiles = ['aadhaarCard', 'passbook', 'collegeIdCard', 'certificate10th', 'certificate12th'];
    const missingFiles = requiredFiles.filter(f => !files[f]);
    
    if (missingFiles.length > 0) {
      newErrors.push('All documents are mandatory.');
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrors([]);

    try {
      const newEnrollment: CadetEnrollment = {
        ...formData,
        id: Math.random().toString(36).substring(2, 11),
        enrollmentDate: new Date().toISOString(),
        status: 'pending',
        documents: {
          photo: files.photo || '',
          aadhaarCard: files.aadhaarCard || '',
          passbook: files.passbook || '',
          collegeIdCard: files.collegeIdCard || '',
          certificate10th: files.certificate10th || '',
          certificate12th: files.certificate12th || '',
        }
      };
      
      // Call parent onSubmit which handles API call
      await onSubmit(newEnrollment);
      
      // Only set submitted state after successful save
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error: any) {
      console.error('Enrollment submission error:', error);
      setErrors(['Failed to submit enrollment. Please try again.']);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Auto-redirect to home page after 3 seconds
  React.useEffect(() => {
    if (isSubmitted) {
      const timer = setTimeout(() => {
        window.location.href = '/';
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isSubmitted]);

  if (isSubmitted) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 animate-in fade-in zoom-in duration-700">
        <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-12 text-center shadow-[0_50px_150px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-slate-800 transform transition-all">
          <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-500/20 animate-bounce p-4 border-4 border-emerald-500">
             <img 
               src="/1.jpg" 
               alt="NCC Logo" 
               className="w-full h-full object-contain"
             />
          </div>
          <h2 className="text-5xl font-black title-font mb-4 text-slate-900 dark:text-white animate-in slide-in-from-bottom duration-700">Successfully Submitted!</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xl font-medium mb-12 leading-relaxed animate-in fade-in duration-1000 delay-200">
            Your enrollment for <span className="text-ncc-red font-bold">{formData.fullName}</span> has been received. 
            The unit officers will verify your documents shortly.
            <br />
            <span className="block mt-6 text-lg font-bold text-ncc-navy dark:text-ncc-skyblue border-t-2 border-slate-50 dark:border-slate-800 pt-6">
              Please wait for official confirmation via email.
            </span>
            <span className="block mt-4 text-sm text-slate-400">
              Redirecting to home page in 3 seconds...
            </span>
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-top duration-700 delay-300">
            <button 
              onClick={() => window.location.href = '/'}
              className="px-10 py-5 bg-ncc-navy text-white rounded-2xl font-black text-xl flex items-center justify-center space-x-3 hover:bg-black transition-all shadow-xl hover:scale-105 active:scale-95"
            >
              <Home size={24} />
              <span>Back to Home</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto bg-white dark:bg-slate-900 rounded-[3rem] shadow-[0_50px_150px_rgba(0,0,0,0.1)] overflow-hidden border border-slate-100 dark:border-slate-800 animate-in fade-in slide-in-from-bottom-10 duration-1000">
      <div className="bg-ncc-navy p-10 md:p-16 text-white relative group overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        <button 
          onClick={onCancel}
          className="absolute top-10 left-10 p-3 rounded-2xl bg-white/10 hover:bg-white/20 transition-all hover:scale-110 active:scale-90 z-10"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex flex-col items-center relative z-10">
          <h2 className="text-5xl lg:text-7xl font-black title-font mb-4 animate-in slide-in-from-top-4 duration-700 text-center">Cadet Registration</h2>
          <p className="text-ncc-skyblue font-black uppercase tracking-[0.4em] text-xs animate-in fade-in duration-1000 delay-300 text-center">New Enrollment Session 2024-25</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-10 md:p-20 space-y-12 stagger-entry">
        {/* Profile Picture Section */}
        <div className="flex flex-col items-center space-y-6 pb-10 border-b-2 border-slate-100 dark:border-slate-800">
          <div className="relative group">
            <div className="w-40 h-40 rounded-[3rem] bg-slate-100 dark:bg-slate-800 border-4 border-white dark:border-slate-700 shadow-2xl overflow-hidden flex items-center justify-center transition-all group-hover:scale-105">
              {files.photo ? (
                <img src={files.photo} alt="Profile Preview" className="w-full h-full object-cover" />
              ) : (
                <User size={64} className="text-slate-300 dark:text-slate-600" />
              )}
            </div>
            <input 
              type="file" 
              id="photo" 
              accept="image/*" 
              onChange={(e) => handleFileChange(e, 'photo')} 
              className="hidden" 
            />
            <label 
              htmlFor="photo" 
              className="absolute -bottom-2 -right-2 p-4 bg-ncc-red text-white rounded-2xl shadow-xl cursor-pointer hover:bg-red-700 transition-all hover:scale-110 active:scale-90"
            >
              <Upload size={20} />
            </label>
          </div>
          <div className="text-center">
            <h3 className="text-xl font-black dark:text-white">Profile Picture</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Upload a clear passport size photo</p>
          </div>
        </div>

        {errors.length > 0 && (
          <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 p-6 rounded-3xl text-red-600 dark:text-red-400 font-bold space-y-1 animate-in shake duration-500">
            {errors.map((err, i) => <p key={i} className="flex items-center gap-2"><ShieldAlert size={16} /> {err}</p>)}
          </div>
        )}

        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-5 duration-700">
          <div className="flex items-center space-x-4 border-b-4 border-ncc-red pb-4 w-fit group">
            <ShieldAlert size={32} className="text-ncc-red group-hover:rotate-12 transition-transform duration-300" />
            <h3 className="font-black text-3xl uppercase tracking-tighter dark:text-white transition-all group-hover:translate-x-1">Cadet Identification</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-x-12 gap-y-8">
            <FormInput label="Full Name" name="fullName" value={formData.fullName} onChange={handleInputChange} required maxLength={40} placeholder="Enter Full Name" index={1} />
            <div className="space-y-2 group animate-in fade-in slide-in-from-left-4 duration-500" style={{ animationDelay: '200ms' }}>
              <label className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block group-hover:text-ncc-navy group-hover:-translate-y-0.5 transition-all duration-300">Applying For (NCC Year) *</label>
              <select name="nccYear" value={formData.nccYear} onChange={handleInputChange} required className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-ncc-navy focus:ring-4 ring-ncc-navy/10 transition-all shadow-sm font-bold cursor-pointer">
                <option value="1st Year">1st Year (Fresher)</option>
                <option value="2nd Year">2nd Year (Existing Cadet)</option>
                <option value="3rd Year">3rd Year (Final Year)</option>
              </select>
            </div>
            <FormInput label="Email" name="email" type="email" value={formData.email} onChange={handleInputChange} required placeholder="email@college.edu" index={2} />
            <div className="space-y-2 group animate-in fade-in slide-in-from-left-4 duration-500" style={{ animationDelay: '300ms' }}>
              <label className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block group-hover:text-ncc-navy group-hover:-translate-y-0.5 transition-all duration-300">Primary Phone Number *</label>
              <div className="relative transform transition-all focus-within:scale-[1.01]">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-400">+91</span>
                <input required name="phone" value={formData.phone} onChange={handleInputChange} type="tel" maxLength={10} placeholder="10 digit number" className="w-full pl-16 pr-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-ncc-navy focus:ring-4 ring-ncc-navy/10 transition-all shadow-sm font-bold" />
              </div>
            </div>
            <FormInput label="Aadhaar Card Number" name="aadhaarNumber" value={formData.aadhaarNumber} onChange={handleInputChange} required maxLength={12} placeholder="XXXX XXXX XXXX" index={3} />
            <FormInput label="Date of Birth" name="dob" type="date" value={formData.dob} onChange={handleInputChange} required index={4} icon={<Calendar size={18} />} />
            <FormInput label="Blood Group" name="bloodGroup" value={formData.bloodGroup} onChange={handleInputChange} placeholder="e.g. AB+" required index={5} />
            <FormInput label="Roll Number" name="collegeId" value={formData.collegeId} onChange={handleInputChange} maxLength={10} placeholder="College ID / Roll No (Optional)" index={6} />
          </div>
          
          <div className="space-y-2 group animate-in fade-in slide-in-from-bottom-4 duration-500 delay-500">
            <label className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block group-hover:text-ncc-navy group-hover:-translate-y-0.5 transition-all duration-300">Permanent Residential Address *</label>
            <textarea required name="address" value={formData.address} onChange={handleInputChange} rows={4} placeholder="Full address with Landmark and Pincode" className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-ncc-navy focus:ring-4 ring-ncc-navy/10 transition-all shadow-sm"></textarea>
          </div>
        </div>

        <div className="space-y-10 pt-10 animate-in fade-in duration-1000 scroll-mt-24">
          <div className="flex items-center space-x-4 border-b-4 border-ncc-navy pb-4 w-fit group">
            <FileText size={32} className="text-ncc-navy dark:text-ncc-skyblue group-hover:scale-110 transition-transform duration-300" />
            <h3 className="font-black text-3xl uppercase tracking-tighter dark:text-white transition-all group-hover:translate-x-1">Compulsory Documents</h3>
          </div>
          <div className="p-5 rounded-2xl border border-red-100 dark:border-red-900/30 bg-red-50 dark:bg-red-500/10 text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-3 animate-pulse">
            <ShieldAlert size={18} className="text-ncc-red" />
            <span>All documents are mandatory. Max file size: 3 MB per document.</span>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            <DocumentInput label="Aadhaar Card (Front & Back) *" id="aadhaarCard" onChange={handleFileChange} fileName={files.aadhaarCard} index={1} />
            <DocumentInput label="Bank Passbook Front Page *" id="passbook" onChange={handleFileChange} fileName={files.passbook} index={2} />
            <DocumentInput label="College ID Card / Admission Proof *" id="collegeIdCard" onChange={handleFileChange} fileName={files.collegeIdCard} index={3} />
            <DocumentInput label="10th Marksheet *" id="certificate10th" onChange={(e) => handleFileChange(e, 'certificate10th')} fileName={files.certificate10th} index={4} />
            <DocumentInput label="12th Marksheet *" id="certificate12th" onChange={(e) => handleFileChange(e, 'certificate12th')} fileName={files.certificate12th} index={5} />
          </div>
        </div>

        <div className="pt-16 flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="group flex-1 bg-ncc-red text-white py-6 rounded-[2rem] text-2xl font-black shadow-2xl hover:bg-red-700 transition-all transform hover:-translate-y-2 flex items-center justify-center space-x-4 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-white"></div>
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Save size={28} className="group-hover:animate-bounce" />
                <span>Submit Registration</span>
              </>
            )}
          </button>
          <button 
            type="button" 
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1 border-4 border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 py-6 rounded-[2rem] text-2xl font-black hover:border-ncc-navy hover:text-ncc-navy transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Discard
          </button>
        </div>
      </form>
    </div>
  );
};

const FormInput: React.FC<{ 
  label: string, 
  name: string, 
  type?: string, 
  value: string, 
  onChange: any, 
  placeholder?: string, 
  required?: boolean, 
  maxLength?: number, 
  index: number,
  icon?: React.ReactNode
}> = ({ label, name, type = 'text', value, onChange, placeholder, required, maxLength, index, icon }) => (
  <div className="space-y-2 group animate-in fade-in slide-in-from-left-4 duration-500" style={{ animationDelay: `${index * 100}ms` }}>
    <label className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block group-hover:text-ncc-navy group-hover:-translate-y-0.5 transition-all duration-300">
      {label} {required && '*'}
    </label>
    <div className="relative transform transition-all focus-within:scale-[1.01]">
      {icon && (
        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          {icon}
        </div>
      )}
      <input 
        required={required} 
        name={name} 
        value={value} 
        onChange={onChange} 
        type={type} 
        placeholder={placeholder} 
        maxLength={maxLength} 
        onClick={(e) => {
          if (type === 'date') {
            try {
              (e.currentTarget as any).showPicker();
            } catch (err) {
              // Fallback for browsers that don't support showPicker
            }
          }
        }}
        className={`w-full ${icon ? 'pl-14' : 'px-6'} py-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-ncc-navy focus:ring-4 ring-ncc-navy/10 transition-all shadow-sm font-bold`} 
      />
    </div>
  </div>
);

const DocumentInput: React.FC<{ label: string, id: string, fileName?: string, index: number, onChange: (e: React.ChangeEvent<HTMLInputElement>, id: string) => void }> = ({ label, id, fileName, index, onChange }) => {
  return (
    <div className="space-y-4 group animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: `${index * 150}ms` }}>
      <label className="text-sm font-black text-slate-700 dark:text-slate-200 block group-hover:text-ncc-red group-hover:-translate-y-1 transition-all duration-300 tracking-tight">
        {label}
      </label>
      <div className="relative transform transition-all hover:scale-[1.02] duration-300">
        <input type="file" id={id} onChange={(e) => onChange(e, id)} className="hidden" accept="image/*,application/pdf" />
        <label htmlFor={id} className={`flex items-center space-x-6 w-full px-8 py-10 border-4 border-dashed rounded-[2.5rem] transition-all cursor-pointer shadow-sm ${fileName ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/5 ring-4 ring-emerald-500/5' : 'border-slate-100 dark:border-slate-800 hover:border-ncc-navy hover:bg-slate-50'}`}>
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 ${fileName ? 'bg-emerald-500 text-white scale-110 rotate-6 shadow-xl' : 'bg-slate-100 dark:bg-slate-950 text-slate-400 group-hover:rotate-12'}`}>
            <Upload size={32} />
          </div>
          <div className="flex-1 overflow-hidden">
            <span className="block text-xl font-black dark:text-white truncate transition-all group-hover:translate-x-1">
              {fileName ? fileName : 'Click to Upload'}
            </span>
            <span className="block text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black mt-2">
              {fileName ? 'Document Secured' : 'Mandatory Upload (Max 3MB)'}
            </span>
          </div>
          {fileName && <CheckCircle className="text-emerald-500 animate-in zoom-in duration-300" size={24} />}
        </label>
      </div>
    </div>
  );
};
