// Test enrollment submission
const testEnrollment = {
  id: 'test_' + Date.now(),
  user_id: null,
  full_name: 'Test Student',
  email: 'test@example.com',
  phone: '9876543210',
  aadhaar_number: '123456789012',
  college_id: 'TEST123',
  dob: '2005-01-01',
  gender: 'male',
  blood_group: 'O+',
  address: 'Test Address',
  ncc_year: '1st Year',
  regimental_no: '',
  documents: JSON.stringify({
    photo: '',
    aadhaarCard: '',
    passbook: '',
    collegeIdCard: '',
    certificate10th: '',
    certificate12th: ''
  }),
  status: 'pending'
};

fetch('http://localhost:3000/api/enrollments', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(testEnrollment)
})
  .then(res => res.json())
  .then(data => {
    console.log('✅ Enrollment API Response:', data);
    
    // Now fetch all enrollments
    return fetch('http://localhost:3000/api/enrollments');
  })
  .then(res => res.json())
  .then(data => {
    console.log('✅ All Enrollments:', data);
    console.log('Total count:', data.data?.length || 0);
  })
  .catch(err => {
    console.error('❌ Error:', err);
  });
