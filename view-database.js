import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'ncc_portal.db');
const db = new Database(dbPath);

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║          NCC PORTAL DATABASE VIEWER                            ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

// ENROLLMENTS
console.log('📋 ENROLLMENTS TABLE\n');
console.log('─'.repeat(80));
const enrollments = db.prepare(`
  SELECT id, full_name, email, phone, status, ncc_year, regimental_no, created_at 
  FROM enrollments 
  ORDER BY created_at DESC
`).all();

if (enrollments.length === 0) {
  console.log('   No enrollments found\n');
} else {
  enrollments.forEach((e, i) => {
    console.log(`\n${i + 1}. ${e.full_name}`);
    console.log(`   ID: ${e.id}`);
    console.log(`   Email: ${e.email}`);
    console.log(`   Phone: ${e.phone}`);
    console.log(`   Status: ${e.status.toUpperCase()}`);
    console.log(`   Year: ${e.ncc_year}`);
    console.log(`   Reg No: ${e.regimental_no || 'Not assigned'}`);
    console.log(`   Created: ${e.created_at}`);
  });
}

console.log('\n' + '─'.repeat(80));
console.log(`\nTotal Enrollments: ${enrollments.length}`);

// STATISTICS
const stats = db.prepare(`
  SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
    SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
  FROM enrollments
`).get();

console.log('\n📊 STATISTICS\n');
console.log('─'.repeat(80));
console.log(`   Total: ${stats.total}`);
console.log(`   Pending: ${stats.pending}`);
console.log(`   Approved: ${stats.approved}`);
console.log(`   Rejected: ${stats.rejected}`);
console.log('─'.repeat(80));

db.close();

console.log('\n✅ Database view complete!\n');
console.log('💡 TIP: Run this script anytime with: node view-database.js\n');
