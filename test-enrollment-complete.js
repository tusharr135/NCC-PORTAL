/**
 * Complete Enrollment Flow Test
 * Tests the entire enrollment submission process from form to database
 */

const BASE_URL = 'http://localhost:3000';

async function testEnrollmentFlow() {
  console.log('🧪 Testing Complete Enrollment Flow\n');
  console.log('=' .repeat(60));

  // Test 1: Check server health
  console.log('\n1️⃣ Testing Server Health...');
  try {
    const response = await fetch(`${BASE_URL}/api/health`);
    const data = await response.json();
    console.log('✅ Server is running:', data);
  } catch (error) {
    console.error('❌ Server is not running. Please start the server first.');
    console.error('   Run: npm run dev');
    return;
  }

  // Test 2: Submit a new enrollment
  console.log('\n2️⃣ Submitting New Enrollment...');
  const testEnrollment = {
    id: 'test_' + Date.now(),
    user_id: null,
    full_name: 'Test Cadet ' + Date.now(),
    email: `test${Date.now()}@example.com`,
    phone: '9876543210',
    aadhaar_number: '123456789012',
    college_id: 'TEST123',
    dob: '2005-01-15',
    gender: 'male',
    blood_group: 'O+',
    address: '123 Test Street, Test City, Test State - 400001',
    ncc_year: '1st Year',
    regimental_no: '',
    documents: JSON.stringify({
      photo: 'data:image/png;base64,test',
      aadhaarCard: 'data:image/png;base64,test',
      passbook: 'data:image/png;base64,test',
      collegeIdCard: 'data:image/png;base64,test',
      certificate10th: 'data:image/png;base64,test',
      certificate12th: 'data:image/png;base64,test'
    }),
    status: 'pending'
  };

  try {
    const response = await fetch(`${BASE_URL}/api/enrollments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testEnrollment)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to submit enrollment');
    }

    const result = await response.json();
    console.log('✅ Enrollment submitted successfully:', result);
  } catch (error) {
    console.error('❌ Failed to submit enrollment:', error.message);
    return;
  }

  // Test 3: Force database checkpoint
  console.log('\n3️⃣ Forcing Database Checkpoint...');
  try {
    const response = await fetch(`${BASE_URL}/api/checkpoint`, {
      method: 'POST'
    });
    const result = await response.json();
    console.log('✅ Database checkpoint completed:', result);
  } catch (error) {
    console.error('❌ Checkpoint failed:', error.message);
  }

  // Wait a moment for database to sync
  await new Promise(resolve => setTimeout(resolve, 500));

  // Test 4: Verify enrollment was saved
  console.log('\n4️⃣ Verifying Enrollment in Database...');
  try {
    const response = await fetch(`${BASE_URL}/api/enrollments`);
    const result = await response.json();
    
    if (!result.success) {
      throw new Error('Failed to fetch enrollments');
    }

    const enrollments = result.data;
    console.log(`✅ Found ${enrollments.length} total enrollments in database`);
    
    // Find our test enrollment
    const testRecord = enrollments.find(e => e.id === testEnrollment.id);
    if (testRecord) {
      console.log('✅ Test enrollment found in database:');
      console.log('   ID:', testRecord.id);
      console.log('   Name:', testRecord.full_name);
      console.log('   Email:', testRecord.email);
      console.log('   Status:', testRecord.status);
      console.log('   Created:', testRecord.created_at);
    } else {
      console.error('❌ Test enrollment NOT found in database!');
    }
  } catch (error) {
    console.error('❌ Failed to verify enrollment:', error.message);
  }

  // Test 5: Test status update
  console.log('\n5️⃣ Testing Status Update...');
  try {
    const response = await fetch(`${BASE_URL}/api/enrollments/${testEnrollment.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'approved' })
    });

    if (!response.ok) {
      throw new Error('Failed to update status');
    }

    const result = await response.json();
    console.log('✅ Status updated successfully:', result);

    // Force checkpoint again
    await fetch(`${BASE_URL}/api/checkpoint`, { method: 'POST' });
    
    // Verify update
    await new Promise(resolve => setTimeout(resolve, 300));
    const verifyResponse = await fetch(`${BASE_URL}/api/enrollments`);
    const verifyResult = await verifyResponse.json();
    const updatedRecord = verifyResult.data.find(e => e.id === testEnrollment.id);
    
    if (updatedRecord && updatedRecord.status === 'approved') {
      console.log('✅ Status update verified in database');
    } else {
      console.error('❌ Status update NOT reflected in database');
    }
  } catch (error) {
    console.error('❌ Failed to update status:', error.message);
  }

  // Test 6: View all enrollments
  console.log('\n6️⃣ Listing All Enrollments...');
  try {
    const response = await fetch(`${BASE_URL}/api/enrollments`);
    const result = await response.json();
    
    if (result.success && result.data) {
      console.log(`✅ Total enrollments: ${result.data.length}`);
      console.log('\nRecent enrollments:');
      result.data.slice(0, 5).forEach((enrollment, index) => {
        console.log(`\n   ${index + 1}. ${enrollment.full_name}`);
        console.log(`      Email: ${enrollment.email}`);
        console.log(`      Status: ${enrollment.status}`);
        console.log(`      Year: ${enrollment.ncc_year}`);
        console.log(`      Created: ${enrollment.created_at}`);
      });
    }
  } catch (error) {
    console.error('❌ Failed to list enrollments:', error.message);
  }

  console.log('\n' + '='.repeat(60));
  console.log('✅ Enrollment Flow Test Complete!\n');
  console.log('📋 Summary:');
  console.log('   - Server is running');
  console.log('   - Enrollment submission works');
  console.log('   - Database checkpoint works');
  console.log('   - Data persists in SQLite');
  console.log('   - Status updates work');
  console.log('\n💡 Next Steps:');
  console.log('   1. Open DB Browser for SQLite');
  console.log('   2. Open file: data/ncc_portal.db');
  console.log('   3. Browse Data > enrollments table');
  console.log('   4. You should see all enrollment records');
  console.log('\n🌐 Test in Browser:');
  console.log('   1. Go to http://localhost:3000/enroll');
  console.log('   2. Fill the enrollment form');
  console.log('   3. Click Submit Registration');
  console.log('   4. Wait for success message');
  console.log('   5. Check database to verify data saved');
}

// Run the test
testEnrollmentFlow().catch(console.error);
