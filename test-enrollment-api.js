// Test script to verify enrollment API endpoint
const testEnrollment = {
  id: 'test-' + Date.now(),
  user_id: null,
  full_name: 'Test Cadet',
  email: 'test@example.com',
  phone: '9876543210',
  aadhaar_number: '123456789012',
  college_id: 'TEST123',
  dob: '2005-01-01',
  gender: 'male',
  blood_group: 'O+',
  address: 'Test Address, Test City, 400001',
  ncc_year: '1st Year',
  regimental_no: '',
  documents: JSON.stringify({
    photo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    aadhaarCard: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    passbook: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    collegeIdCard: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    certificate10th: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    certificate12th: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
  }),
  status: 'pending'
};

async function testEnrollmentSubmission() {
  console.log('🧪 Testing enrollment submission...\n');
  
  try {
    console.log('📤 Sending POST request to /api/enrollments');
    const response = await fetch('http://localhost:3000/api/enrollments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testEnrollment)
    });
    
    console.log('📥 Response status:', response.status, response.statusText);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Error response:', errorData);
      throw new Error(errorData.error || `Server returned ${response.status}`);
    }
    
    const result = await response.json();
    console.log('✅ Success response:', result);
    
    // Verify the enrollment was saved
    console.log('\n🔍 Verifying enrollment was saved...');
    const getResponse = await fetch('http://localhost:3000/api/enrollments');
    const enrollments = await getResponse.json();
    
    const savedEnrollment = enrollments.data.find(e => e.id === testEnrollment.id);
    if (savedEnrollment) {
      console.log('✅ Enrollment found in database:', {
        id: savedEnrollment.id,
        name: savedEnrollment.full_name,
        email: savedEnrollment.email,
        status: savedEnrollment.status
      });
    } else {
      console.log('⚠️ Enrollment not found in database');
    }
    
    console.log('\n✅ Test completed successfully!');
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    process.exit(1);
  }
}

testEnrollmentSubmission();
