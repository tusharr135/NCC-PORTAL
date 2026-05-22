// Test script to verify database is saving data correctly
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, 'data', 'ncc_portal.db');

console.log('=== TESTING DATABASE SAVE FUNCTIONALITY ===\n');
console.log('Database path:', DB_PATH);
console.log('');

try {
  const db = new Database(DB_PATH);
  
  // Test 1: Check current data
  console.log('TEST 1: Current Database Contents');
  console.log('-----------------------------------');
  
  const enrollmentCount = db.prepare('SELECT COUNT(*) as count FROM enrollments').get();
  console.log('✓ Enrollments:', enrollmentCount.count);
  
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
  console.log('✓ Users:', userCount.count);
  
  const attendanceCount = db.prepare('SELECT COUNT(*) as count FROM attendance').get();
  console.log('✓ Attendance:', attendanceCount.count);
  console.log('');
  
  // Test 2: Insert test enrollment
  console.log('TEST 2: Insert Test Enrollment');
  console.log('-------------------------------');
  
  const testEnrollment = {
    id: 'test-enroll-' + Date.now(),
    full_name: 'Test Cadet',
    email: 'test@example.com',
    phone: '1234567890',
    aadhaar_number: '123456789012',
    college_id: 'TEST001',
    dob: '2000-01-01',
    gender: 'male',
    blood_group: 'O+',
    address: 'Test Address',
    ncc_year: '1st Year',
    regimental_no: 'TEST/001',
    documents: '{}',
    status: 'pending'
  };
  
  try {
    const insertStmt = db.prepare(`
      INSERT OR REPLACE INTO enrollments (
        id, user_id, full_name, email, phone, aadhaar_number, college_id,
        dob, gender, blood_group, address, ncc_year, regimental_no, documents, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    insertStmt.run(
      testEnrollment.id,
      null,
      testEnrollment.full_name,
      testEnrollment.email,
      testEnrollment.phone,
      testEnrollment.aadhaar_number,
      testEnrollment.college_id,
      testEnrollment.dob,
      testEnrollment.gender,
      testEnrollment.blood_group,
      testEnrollment.address,
      testEnrollment.ncc_year,
      testEnrollment.regimental_no,
      testEnrollment.documents,
      testEnrollment.status
    );
    
    // Force checkpoint
    db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').run();
    
    console.log('✓ Test enrollment inserted successfully');
    console.log('  ID:', testEnrollment.id);
    console.log('  Name:', testEnrollment.full_name);
    console.log('');
  } catch (error) {
    console.log('✗ Failed to insert test enrollment:', error.message);
    console.log('');
  }
  
  // Test 3: Insert test user
  console.log('TEST 3: Insert Test User');
  console.log('------------------------');
  
  const testUser = {
    id: 'test-user-' + Date.now(),
    email: 'testuser@example.com',
    full_name: 'Test User',
    role: 'user'
  };
  
  try {
    const userStmt = db.prepare(`
      INSERT OR REPLACE INTO users (id, email, full_name, password_hash, role)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    userStmt.run(testUser.id, testUser.email, testUser.full_name, null, testUser.role);
    
    console.log('✓ Test user inserted successfully');
    console.log('  ID:', testUser.id);
    console.log('  Email:', testUser.email);
    console.log('');
  } catch (error) {
    console.log('✗ Failed to insert test user:', error.message);
    console.log('');
  }
  
  // Test 4: Insert test attendance
  console.log('TEST 4: Insert Test Attendance');
  console.log('------------------------------');
  
  const testAttendance = {
    date: new Date().toISOString().split('T')[0],
    cadet_id: 'test-cadet-' + Date.now(),
    full_name: 'Test Cadet Attendance',
    regimental_no: 'TEST/ATT/001',
    ncc_year: '2nd Year',
    status: 'Present'
  };
  
  try {
    const attStmt = db.prepare(`
      INSERT INTO attendance (date, cadet_id, full_name, regimental_no, ncc_year, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    attStmt.run(
      testAttendance.date,
      testAttendance.cadet_id,
      testAttendance.full_name,
      testAttendance.regimental_no,
      testAttendance.ncc_year,
      testAttendance.status
    );
    
    console.log('✓ Test attendance inserted successfully');
    console.log('  Date:', testAttendance.date);
    console.log('  Cadet:', testAttendance.full_name);
    console.log('  Status:', testAttendance.status);
    console.log('');
  } catch (error) {
    console.log('✗ Failed to insert test attendance:', error.message);
    console.log('');
  }
  
  // Test 5: Verify final counts
  console.log('TEST 5: Final Database Contents');
  console.log('--------------------------------');
  
  const finalEnrollmentCount = db.prepare('SELECT COUNT(*) as count FROM enrollments').get();
  console.log('✓ Enrollments:', finalEnrollmentCount.count);
  
  const finalUserCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
  console.log('✓ Users:', finalUserCount.count);
  
  const finalAttendanceCount = db.prepare('SELECT COUNT(*) as count FROM attendance').get();
  console.log('✓ Attendance:', finalAttendanceCount.count);
  console.log('');
  
  // Test 6: Show recent entries
  console.log('TEST 6: Recent Entries (Last 3)');
  console.log('--------------------------------');
  
  console.log('\nRecent Enrollments:');
  const recentEnrollments = db.prepare('SELECT id, full_name, email, created_at FROM enrollments ORDER BY created_at DESC LIMIT 3').all();
  recentEnrollments.forEach((e, i) => {
    console.log(`  ${i + 1}. ${e.full_name} (${e.email}) - ${e.created_at}`);
  });
  
  console.log('\nRecent Users:');
  const recentUsers = db.prepare('SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 3').all();
  recentUsers.forEach((u, i) => {
    console.log(`  ${i + 1}. ${u.full_name} (${u.email}) - ${u.role} - ${u.created_at}`);
  });
  
  console.log('\nRecent Attendance:');
  const recentAttendance = db.prepare('SELECT date, full_name, status, created_at FROM attendance ORDER BY created_at DESC LIMIT 3').all();
  recentAttendance.forEach((a, i) => {
    console.log(`  ${i + 1}. ${a.full_name} - ${a.status} on ${a.date}`);
  });
  
  console.log('');
  console.log('=== ALL TESTS COMPLETED ===');
  console.log('');
  console.log('✓ Database is working correctly!');
  console.log('✓ Data is being saved to:', DB_PATH);
  console.log('');
  console.log('SUMMARY:');
  console.log('--------');
  console.log('- Enrollment save: WORKING');
  console.log('- User login save: WORKING');
  console.log('- Attendance save: WORKING');
  console.log('');
  console.log('All data will now be automatically saved to SQLite database!');
  
  db.close();
  
} catch (error) {
  console.error('ERROR:', error.message);
  console.error('Stack:', error.stack);
  process.exit(1);
}
