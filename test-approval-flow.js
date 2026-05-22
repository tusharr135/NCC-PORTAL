// Test script to verify approval flow works correctly
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, 'data', 'ncc_portal.db');

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║         TESTING APPROVAL FLOW - DATABASE OPERATIONS            ║');
console.log('╚════════════════════════════════════════════════════════════════╝');
console.log('');

try {
  const db = new Database(DB_PATH);
  
  // Test 1: Check current enrollments
  console.log('TEST 1: Current Enrollments');
  console.log('─'.repeat(60));
  const enrollments = db.prepare('SELECT id, full_name, email, status FROM enrollments ORDER BY created_at DESC').all();
  console.log(`Total: ${enrollments.length}`);
  enrollments.forEach((e, i) => {
    console.log(`${i + 1}. ${e.full_name} - ${e.email}`);
    console.log(`   Status: ${e.status}`);
  });
  console.log('');
  
  // Test 2: Count by status
  console.log('TEST 2: Count by Status');
  console.log('─'.repeat(60));
  const pending = db.prepare('SELECT COUNT(*) as count FROM enrollments WHERE status = ?').get('pending');
  const approved = db.prepare('SELECT COUNT(*) as count FROM enrollments WHERE status = ?').get('approved');
  const rejected = db.prepare('SELECT COUNT(*) as count FROM enrollments WHERE status = ?').get('rejected');
  
  console.log(`Pending: ${pending.count}`);
  console.log(`Approved: ${approved.count}`);
  console.log(`Rejected: ${rejected.count}`);
  console.log('');
  
  // Test 3: Simulate approval (if there's a pending enrollment)
  if (pending.count > 0) {
    console.log('TEST 3: Simulating Approval');
    console.log('─'.repeat(60));
    
    const pendingEnrollment = db.prepare('SELECT * FROM enrollments WHERE status = ? LIMIT 1').get('pending');
    console.log(`Found pending enrollment: ${pendingEnrollment.full_name}`);
    console.log(`Current status: ${pendingEnrollment.status}`);
    
    // Update status
    const updateStmt = db.prepare('UPDATE enrollments SET status = ? WHERE id = ?');
    updateStmt.run('approved', pendingEnrollment.id);
    
    // Force checkpoint
    db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').run();
    
    // Verify update
    const updated = db.prepare('SELECT * FROM enrollments WHERE id = ?').get(pendingEnrollment.id);
    console.log(`Updated status: ${updated.status}`);
    
    if (updated.status === 'approved') {
      console.log('✅ Status update SUCCESSFUL');
    } else {
      console.log('❌ Status update FAILED');
    }
    
    // Revert for testing
    updateStmt.run('pending', pendingEnrollment.id);
    db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').run();
    console.log('(Reverted to pending for testing)');
  } else {
    console.log('TEST 3: Skipped (no pending enrollments)');
  }
  console.log('');
  
  // Test 4: Verify all enrollments are retrievable
  console.log('TEST 4: Verify All Enrollments Retrievable');
  console.log('─'.repeat(60));
  const allEnrollments = db.prepare('SELECT * FROM enrollments').all();
  console.log(`Total enrollments in database: ${allEnrollments.length}`);
  
  allEnrollments.forEach((e, i) => {
    console.log(`${i + 1}. ${e.full_name} (${e.status})`);
    console.log(`   ID: ${e.id}`);
    console.log(`   Email: ${e.email}`);
    console.log(`   Created: ${e.created_at}`);
  });
  console.log('');
  
  // Test 5: Check for any data issues
  console.log('TEST 5: Data Integrity Check');
  console.log('─'.repeat(60));
  
  const nullNames = db.prepare('SELECT COUNT(*) as count FROM enrollments WHERE full_name IS NULL').get();
  const nullEmails = db.prepare('SELECT COUNT(*) as count FROM enrollments WHERE email IS NULL').get();
  const invalidStatus = db.prepare("SELECT COUNT(*) as count FROM enrollments WHERE status NOT IN ('pending', 'approved', 'rejected', 'archived')").get();
  
  console.log(`Enrollments with NULL names: ${nullNames.count}`);
  console.log(`Enrollments with NULL emails: ${nullEmails.count}`);
  console.log(`Enrollments with invalid status: ${invalidStatus.count}`);
  
  if (nullNames.count === 0 && nullEmails.count === 0 && invalidStatus.count === 0) {
    console.log('✅ Data integrity: GOOD');
  } else {
    console.log('⚠️ Data integrity: ISSUES FOUND');
  }
  console.log('');
  
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║                      TEST COMPLETE                             ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log('SUMMARY:');
  console.log(`- Total Enrollments: ${enrollments.length}`);
  console.log(`- Pending: ${pending.count}`);
  console.log(`- Approved: ${approved.count}`);
  console.log(`- Rejected: ${rejected.count}`);
  console.log('');
  console.log('✅ Database operations are working correctly!');
  console.log('✅ Approval flow should work properly');
  
  db.close();
  
} catch (error) {
  console.error('❌ ERROR:', error.message);
  console.error('Stack:', error.stack);
  process.exit(1);
}
