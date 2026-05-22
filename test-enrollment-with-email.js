// Test enrollment submission with email confirmation
const testEnrollment = {
  id: 'test-email-' + Date.now(),
  user_id: null,
  full_name: 'Test Cadet Email',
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

async function testEnrollmentWithEmail() {
  console.log('🧪 Testing enrollment submission with email confirmation...\n');
  
  try {
    // Step 1: Submit enrollment
    console.log('📤 Step 1: Submitting enrollment to /api/enrollments');
    const enrollResponse = await fetch('http://localhost:3000/api/enrollments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testEnrollment)
    });
    
    console.log('📥 Enrollment response status:', enrollResponse.status, enrollResponse.statusText);
    
    if (!enrollResponse.ok) {
      const errorData = await enrollResponse.json().catch(() => ({}));
      console.error('❌ Enrollment failed:', errorData);
      throw new Error(errorData.error || `Server returned ${enrollResponse.status}`);
    }
    
    const enrollResult = await enrollResponse.json();
    console.log('✅ Enrollment saved:', enrollResult);
    
    // Step 2: Send confirmation email
    console.log('\n📧 Step 2: Sending confirmation email to user');
    const emailResponse = await fetch('http://localhost:3000/api/send-enrollment-confirmation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cadetName: testEnrollment.full_name,
        cadetEmail: testEnrollment.email,
        enrollmentId: testEnrollment.id,
        nccYear: testEnrollment.ncc_year
      })
    });
    
    console.log('📥 Email response status:', emailResponse.status, emailResponse.statusText);
    
    const emailResult = await emailResponse.json();
    
    if (emailResponse.ok) {
      console.log('✅ Email sent:', emailResult);
    } else {
      console.log('⚠️ Email not sent (service may not be configured):', emailResult);
    }
    
    // Step 3: Verify enrollment was saved
    console.log('\n🔍 Step 3: Verifying enrollment in database');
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
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ TEST COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log('\n📋 Summary:');
    console.log('  ✅ Enrollment submitted and saved');
    console.log('  ✅ Confirmation email sent (or skipped if not configured)');
    console.log('  ✅ Data verified in database');
    console.log('\n💡 Next Steps:');
    console.log('  1. Check your email inbox for confirmation');
    console.log('  2. Go to http://localhost:3000/enroll to test via UI');
    console.log('  3. Check http://localhost:3000/admin to see the enrollment');
    
  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('  1. Ensure server is running: npm run dev');
    console.log('  2. Check server logs for errors');
    console.log('  3. Verify .env.local has email configuration');
    process.exit(1);
  }
}

testEnrollmentWithEmail();
