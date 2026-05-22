// Test all API endpoints
async function testAllEndpoints() {
  const baseURL = 'http://localhost:3000';
  
  console.log('🧪 TESTING ALL API ENDPOINTS\n');
  console.log('═'.repeat(80));
  
  let passed = 0;
  let failed = 0;

  // Test 1: /api/applications
  console.log('\n1️⃣  Testing GET /api/applications');
  try {
    const response = await fetch(`${baseURL}/api/applications`);
    const data = await response.json();
    if (response.ok && data.success) {
      console.log(`   ✅ SUCCESS - Retrieved ${data.data.length} applications`);
      passed++;
    } else {
      console.log('   ❌ FAILED');
      failed++;
    }
  } catch (error) {
    console.log('   ❌ ERROR:', error.message);
    failed++;
  }

  // Test 2: /api/enrollments
  console.log('\n2️⃣  Testing GET /api/enrollments');
  try {
    const response = await fetch(`${baseURL}/api/enrollments`);
    const data = await response.json();
    if (response.ok && data.success) {
      console.log(`   ✅ SUCCESS - Retrieved ${data.data.length} enrollments`);
      passed++;
    } else {
      console.log('   ❌ FAILED');
      failed++;
    }
  } catch (error) {
    console.log('   ❌ ERROR:', error.message);
    failed++;
  }

  // Test 3: /api/users
  console.log('\n3️⃣  Testing GET /api/users');
  try {
    const response = await fetch(`${baseURL}/api/users`);
    const data = await response.json();
    if (response.ok && data.success) {
      console.log(`   ✅ SUCCESS - Retrieved ${data.data.length} users`);
      passed++;
    } else {
      console.log('   ❌ FAILED');
      failed++;
    }
  } catch (error) {
    console.log('   ❌ ERROR:', error.message);
    failed++;
  }

  // Test 4: /api/attendance
  console.log('\n4️⃣  Testing GET /api/attendance');
  try {
    const response = await fetch(`${baseURL}/api/attendance`);
    const data = await response.json();
    if (response.ok && data.success) {
      console.log(`   ✅ SUCCESS - Retrieved ${data.data.length} attendance records`);
      passed++;
    } else {
      console.log('   ❌ FAILED');
      failed++;
    }
  } catch (error) {
    console.log('   ❌ ERROR:', error.message);
    failed++;
  }

  // Test 5: /api/health
  console.log('\n5️⃣  Testing GET /api/health');
  try {
    const response = await fetch(`${baseURL}/api/health`);
    const data = await response.json();
    if (response.ok && data.status === 'ok') {
      console.log('   ✅ SUCCESS - Server is healthy');
      passed++;
    } else {
      console.log('   ❌ FAILED');
      failed++;
    }
  } catch (error) {
    console.log('   ❌ ERROR:', error.message);
    failed++;
  }

  // Summary
  console.log('\n' + '═'.repeat(80));
  console.log('\n📊 TEST RESULTS:');
  console.log(`   ✅ Passed: ${passed}`);
  console.log(`   ❌ Failed: ${failed}`);
  console.log(`   📈 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(0)}%`);
  
  if (failed === 0) {
    console.log('\n🎉 ALL TESTS PASSED! All endpoints are working.\n');
  } else {
    console.log('\n⚠️  Some tests failed. Check the errors above.\n');
  }
}

testAllEndpoints();
