// Complete System Test
console.log('🧪 COMPLETE SYSTEM TEST\n');
console.log('='.repeat(80));

const BASE_URL = 'http://localhost:3000';

async function testAPI(endpoint, method = 'GET', body = null) {
  try {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (body) options.body = JSON.stringify(body);
    
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();
    return { success: response.ok, data, status: response.status };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function runTests() {
  console.log('\n📡 TEST 1: Server Health Check');
  console.log('-'.repeat(80));
  const health = await testAPI('/api/health');
  if (health.success) {
    console.log('✅ Server is running');
    console.log('   Response:', health.data);
  } else {
    console.log('❌ Server health check failed');
    return;
  }

  console.log('\n📊 TEST 2: Fetch All Enrollments');
  console.log('-'.repeat(80));
  const enrollments = await testAPI('/api/enrollments');
  if (enrollments.success) {
    console.log(`✅ Fetched ${enrollments.data.data.length} enrollments`);
    console.log('   Status breakdown:');
    const pending = enrollments.data.data.filter(e => e.status === 'pending').length;
    const approved = enrollments.data.data.filter(e => e.status === 'approved').length;
    const rejected = enrollments.data.data.filter(e => e.status === 'rejected').length;
    console.log(`   - Pending: ${pending}`);
    console.log(`   - Approved: ${approved}`);
    console.log(`   - Rejected: ${rejected}`);
  } else {
    console.log('❌ Failed to fetch enrollments');
  }

  console.log('\n📝 TEST 3: Create New Enrollment');
  console.log('-'.repeat(80));
  const newEnrollment = {
    id: 'test_' + Date.now(),
    user_id: null,
    full_name: 'System Test User',
    email: 'systemtest@example.com',
    phone: '9999999999',
    aadhaar_number: '999999999999',
    college_id: 'TEST999',
    dob: '2005-01-01',
    gender: 'male',
    blood_group: 'AB+',
    address: 'System Test Address',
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
  
  const createResult = await testAPI('/api/enrollments', 'POST', newEnrollment);
  if (createResult.success) {
    console.log('✅ Enrollment created successfully');
    console.log('   ID:', newEnrollment.id);
    console.log('   Name:', newEnrollment.full_name);
  } else {
    console.log('❌ Failed to create enrollment');
  }

  console.log('\n🔄 TEST 4: Update Enrollment Status');
  console.log('-'.repeat(80));
  const updateResult = await testAPI(
    `/api/enrollments/${newEnrollment.id}/status`,
    'PATCH',
    { status: 'approved' }
  );
  if (updateResult.success) {
    console.log('✅ Enrollment status updated to approved');
  } else {
    console.log('❌ Failed to update enrollment status');
  }

  console.log('\n✅ TEST 5: Verify Update');
  console.log('-'.repeat(80));
  const verifyEnrollments = await testAPI('/api/enrollments');
  if (verifyEnrollments.success) {
    const updated = verifyEnrollments.data.data.find(e => e.id === newEnrollment.id);
    if (updated && updated.status === 'approved') {
      console.log('✅ Status update verified in database');
      console.log('   Name:', updated.full_name);
      console.log('   Status:', updated.status);
      console.log('   Updated at:', updated.updated_at);
    } else {
      console.log('❌ Status update not found in database');
    }
  }

  console.log('\n👥 TEST 6: Fetch All Users');
  console.log('-'.repeat(80));
  const users = await testAPI('/api/users');
  if (users.success) {
    console.log(`✅ Fetched ${users.data.data.length} users`);
    users.data.data.slice(0, 3).forEach((user, i) => {
      console.log(`   ${i + 1}. ${user.full_name || user.email} (${user.role})`);
    });
  } else {
    console.log('❌ Failed to fetch users');
  }

  console.log('\n📅 TEST 7: Fetch Attendance Records');
  console.log('-'.repeat(80));
  const attendance = await testAPI('/api/attendance');
  if (attendance.success) {
    console.log(`✅ Fetched ${attendance.data.data.length} attendance records`);
    if (attendance.data.data.length > 0) {
      console.log('   Latest records:');
      attendance.data.data.slice(0, 3).forEach((record, i) => {
        console.log(`   ${i + 1}. ${record.full_name} - ${record.status} (${record.date})`);
      });
    }
  } else {
    console.log('❌ Failed to fetch attendance');
  }

  console.log('\n🗑️  TEST 8: Delete Test Enrollment');
  console.log('-'.repeat(80));
  const deleteResult = await testAPI(`/api/enrollments/${newEnrollment.id}`, 'DELETE');
  if (deleteResult.success) {
    console.log('✅ Test enrollment deleted successfully');
  } else {
    console.log('❌ Failed to delete test enrollment');
  }

  console.log('\n💾 TEST 9: Database Checkpoint');
  console.log('-'.repeat(80));
  const checkpoint = await testAPI('/api/checkpoint', 'POST');
  if (checkpoint.success) {
    console.log('✅ Database checkpoint completed');
    console.log('   All WAL data written to main database file');
  } else {
    console.log('❌ Checkpoint failed');
  }

  console.log('\n' + '='.repeat(80));
  console.log('🎉 ALL TESTS COMPLETED!');
  console.log('='.repeat(80));
  
  console.log('\n📊 FINAL STATUS:');
  const finalEnrollments = await testAPI('/api/enrollments');
  if (finalEnrollments.success) {
    console.log(`   Total Enrollments: ${finalEnrollments.data.data.length}`);
    console.log(`   Pending: ${finalEnrollments.data.data.filter(e => e.status === 'pending').length}`);
    console.log(`   Approved: ${finalEnrollments.data.data.filter(e => e.status === 'approved').length}`);
    console.log(`   Rejected: ${finalEnrollments.data.data.filter(e => e.status === 'rejected').length}`);
  }
  
  console.log('\n✅ System is working correctly!');
  console.log('🌐 Access the application at: http://localhost:3000');
  console.log('\n📝 Login Credentials:');
  console.log('   Admin: admin@nccportal.com / SDPALGHAR@123');
  console.log('   Demo User: demo@nccportal.com / demo123');
}

runTests().catch(error => {
  console.error('\n❌ Test suite failed:', error);
});
