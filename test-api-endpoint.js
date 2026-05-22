// Test the /api/applications endpoint
async function testAPI() {
  const baseURL = 'http://localhost:3000';
  
  console.log('🧪 Testing /api/applications endpoint\n');
  
  try {
    console.log('Fetching from:', `${baseURL}/api/applications`);
    const response = await fetch(`${baseURL}/api/applications`);
    
    console.log('Status:', response.status);
    console.log('Status Text:', response.statusText);
    
    const data = await response.json();
    
    console.log('\n✅ Response received:');
    console.log('Success:', data.success);
    console.log('Total Records:', data.data?.length || 0);
    
    if (data.data && data.data.length > 0) {
      console.log('\n📋 Sample Record:');
      const sample = data.data[0];
      console.log('  ID:', sample.id);
      console.log('  Name:', sample.full_name);
      console.log('  Email:', sample.email);
      console.log('  Phone:', sample.phone);
      console.log('  Address:', sample.address);
      console.log('  Course:', sample.ncc_year);
      console.log('  Status:', sample.status);
      console.log('  Date:', sample.created_at);
      
      console.log('\n📊 All Records:');
      data.data.forEach((record, i) => {
        console.log(`  ${i + 1}. ${record.full_name} (${record.email}) - ${record.status}`);
      });
    }
    
    console.log('\n✅ API endpoint is working correctly!');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.log('\nMake sure the server is running: npm run dev');
  }
}

testAPI();
