// Complete system test - Run with: node test-system.js
console.log('🧪 NCC PORTAL SYSTEM TEST\n');
console.log('═'.repeat(80));

const baseURL = 'http://localhost:3000';

async function testSystem() {
  let passed = 0;
  let failed = 0;

  // Test 1: Server Health
  console.log('\n1️⃣  Testing Server Health...');
  try {
    const response = await fetch(`${baseURL}/api/health`);
    const data = await response.json();
    if (data.status === 'ok') {
      console.log('   ✅ Server is running');
      passed++;
    } else {
      console.log('   ❌ Server health check failed');
      failed++;
    }
  } catch (error) {
    console.log('   ❌ Cannot connect to server:', error.message);
    failed++;
  }

  // Test 2: Get Enrollments
  console.log('\n2️⃣  Testing GET /api/enrollments...');
  try {
    const response = await fetch(`${baseURL}/api/enrollments`);
    const data = await response.json();
    if (data.success && data.data) {
      console.log(`   ✅ Retrieved ${data.data.length} enrollments`);
      passed++;
    } else {
      console.log('   ❌ Failed to get enrollments');
      failed++;
    }
  } catch (error) {
    console.log('   ❌ Error:', error.message);
    failed++;
  }

  // Test 3: Database Checkpoint
  console.log('\n3️⃣  Testing Database Checkpoint...');
  try {
    const response = await fetch(`${baseURL}/api/checkpoint`, {
      method: 'POST'
    });
    const data = await response.json();
    if (data.success) {
      console.log('   ✅ Database checkpoint successful');
      passed++;
    } else {
      console.log('   ❌ Checkpoint failed');
      failed++;
    }
  } catch (error) {
    console.log('   ❌ Error:', error.message);
    failed++;
  }

  // Test 4: Create Test Enrollment
  console.log('\n4️⃣  Testing POST /api/enrollments...');
  const testEnrollment = {
    id: 'test-' + Date.now(),
    full_name: 'System Test User',
    email: 'systemtest@ncc.edu',
    phone: '9999999999',
    aadhaar_number: '999999999999',
    college_id: 'TEST999',
    dob: '2005-01-01',
    gender: 'male',
    blood_group: 'AB+',
    address: 'Test Address',
    ncc_year: '1st Year',
    regimental_no: 'TEST' + Date.now(),
    documents: JSON.stringify({}),
    status: 'pending'
  };

  try {
    const response = await fetch(`${baseURL}/api/enrollments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testEnrollment)
    });
    const data = await response.json();
    if (data.success) {
      console.log('   ✅ Test enrollment created');
      passed++;
      
      // Clean up - delete test enrollment
      await fetch(`${baseURL}/api/enrollments/${testEnrollment.id}`, {
        method: 'DELETE'
      });
      console.log('   🧹 Test data cleaned up');
    } else {
      console.log('   ❌ Failed to create enrollment');
      failed++;
    }
  } catch (error) {
    console.log('   ❌ Error:', error.message);
    failed++;
  }

  // Summary
  console.log('\n' + '═'.repeat(80));
  console.log('\n📊 TEST RESULTS:');
  console.log(`   ✅ Passed: ${passed}`);
  console.log(`   ❌ Failed: ${failed}`);
  console.log(`   📈 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(0)}%`);
  
  if (failed === 0) {
    console.log('\n🎉 ALL TESTS PASSED! System is working perfectly.\n');
  } else {
    console.log('\n⚠️  Some tests failed. Check the errors above.\n');
  }
}

testSystem();
