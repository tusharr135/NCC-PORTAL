import emailjs from '@emailjs/browser';

// Initialize EmailJS
const initEmailJS = () => {
  const userId = import.meta.env.VITE_EMAILJS_USER_ID;
  if (userId) {
    try {
      emailjs.init(userId);
      console.log('✅ EmailJS initialized');
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize EmailJS:', error);
      return false;
    }
  }
  console.warn('⚠️ EmailJS user ID not found');
  return false;
};

// Send enrollment confirmation email to user
export const sendEnrollmentConfirmation = async (
  cadetName: string,
  cadetEmail: string,
  enrollmentId: string,
  nccYear: string
): Promise<{ success: boolean; error?: any }> => {
  try {
    // Initialize EmailJS
    initEmailJS();

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_CONFIRMATION_ID;
    const userId = import.meta.env.VITE_EMAILJS_USER_ID;

    if (!serviceId || !templateId || !userId) {
      const missingConfig = {
        serviceId: serviceId || 'MISSING',
        templateId: templateId || 'MISSING',
        userId: userId || 'MISSING'
      };
      console.error('❌ EmailJS configuration missing:', missingConfig);
      console.error('⚠️ Check your .env.local file for these variables:');
      console.error('   VITE_EMAILJS_SERVICE_ID');
      console.error('   VITE_EMAILJS_TEMPLATE_CONFIRMATION_ID');
      console.error('   VITE_EMAILJS_USER_ID');
      return { success: false, error: 'EmailJS not configured: ' + JSON.stringify(missingConfig) };
    }

    console.log('📧 Sending enrollment confirmation email...');
    console.log('To:', cadetEmail);
    console.log('Template:', templateId);

    const templateParams = {
      to_email: cadetEmail,
      to_name: cadetName,
      cadet_name: cadetName,
      enrollment_id: enrollmentId,
      ncc_year: nccYear,
      submission_date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    };

    const response = await emailjs.send(
      serviceId,
      templateId,
      templateParams,
      userId
    );

    console.log('✅ Email sent successfully:', response);
    return { success: true };
  } catch (error: any) {
    console.error('❌ Failed to send email:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.text || error.message,
      status: error.status,
      serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
      templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_CONFIRMATION_ID
    });
    
    // Provide specific error messages
    if (error.status === 404) {
      console.error('⚠️ Template not found! Create "template_confirmation" in EmailJS dashboard');
      console.error('   Go to: https://dashboard.emailjs.com/');
    } else if (error.status === 401 || error.status === 403) {
      console.error('⚠️ Authentication failed! Check your VITE_EMAILJS_USER_ID');
    }
    
    return { success: false, error };
  }
};

// Send approval/rejection email (used by admin)
export const sendStatusEmail = async (
  cadetName: string,
  cadetEmail: string,
  status: 'approved' | 'rejected',
  regimentalNo?: string
): Promise<{ success: boolean; error?: any }> => {
  try {
    initEmailJS();

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = status === 'approved'
      ? import.meta.env.VITE_EMAILJS_TEMPLATE_APPROVAL_ID
      : import.meta.env.VITE_EMAILJS_TEMPLATE_REJECT_ID;
    const userId = import.meta.env.VITE_EMAILJS_USER_ID;

    if (!serviceId || !templateId || !userId) {
      console.error('❌ EmailJS configuration missing');
      return { success: false, error: 'EmailJS not configured' };
    }

    console.log(`📧 Sending ${status} email to:`, cadetEmail);

    const templateParams = {
      to_email: cadetEmail,
      to_name: cadetName,
      cadet_name: cadetName,
      regimental_no: regimentalNo || 'N/A',
      status: status,
      decision_date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    };

    const response = await emailjs.send(
      serviceId,
      templateId,
      templateParams,
      userId
    );

    console.log('✅ Status email sent successfully:', response);
    return { success: true };
  } catch (error: any) {
    console.error('❌ Failed to send status email:', error);
    return { success: false, error };
  }
};
