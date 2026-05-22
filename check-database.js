// Check database contents
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'data', 'ncc_portal.db');
console.log('📂 Database path:', dbPath);

try {
  const db = new Database(dbPath);
  
  // Force checkpoint to write WAL to main file
  console.log('\n🔄 Running checkpoint to write WAL data to main file...');
  db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').run();
  console.log('✅ Checkpoint completed\n');
  
  // Check enrollments
  console.log('📊 ENROLLMENTS TABLE:');
  console.log('='.repeat(80));
  const enrollments = db.prepare('SELECT * FROM enrollments ORDER BY created_at DESC').all();
  console.log(`Total enrollments: ${enrollments.length}\n`);
  
  enrollments.forEach((row, index) => {
    console.log(`${index + 1}. ${row.full_name}`);
    console.log(`   Email: ${row.email}`);
    console.log(`   Status: ${row.status}`);
    console.log(`   Created: ${row.created_at}`);
    console.log(`   ID: ${row.id}`);
    console.log('');
  });
  
  // Check users
  console.log('\n👥 USERS TABLE:');
  console.log('='.repeat(80));
  const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
  console.log(`Total users: ${users.length}\n`);
  
  users.forEach((row, index) => {
    console.log(`${index + 1}. ${row.full_name || 'N/A'}`);
    console.log(`   Email: ${row.email}`);
    console.log(`   Role: ${row.role}`);
    console.log(`   Created: ${row.created_at}`);
    console.log('');
  });
  
  // Check attendance
  console.log('\n📅 ATTENDANCE TABLE:');
  console.log('='.repeat(80));
  const attendance = db.prepare('SELECT * FROM attendance ORDER BY date DESC LIMIT 10').all();
  console.log(`Total attendance records: ${attendance.length}\n`);
  
  attendance.forEach((row, index) => {
    console.log(`${index + 1}. ${row.full_name} - ${row.status}`);
    console.log(`   Date: ${row.date}`);
    console.log(`   Reg No: ${row.regimental_no || 'N/A'}`);
    console.log('');
  });
  
  // Database file info
  const stats = fs.statSync(dbPath);
  console.log('\n📁 DATABASE FILE INFO:');
  console.log('='.repeat(80));
  console.log(`File size: ${(stats.size / 1024).toFixed(2)} KB`);
  console.log(`Last modified: ${stats.mtime}`);
  
  // Check for WAL file
  const walPath = dbPath + '-wal';
  if (fs.existsSync(walPath)) {
    const walStats = fs.statSync(walPath);
    console.log(`\n⚠️  WAL file exists: ${(walStats.size / 1024).toFixed(2)} KB`);
    console.log('   (This is normal - data is being written through WAL mode)');
  }
  
  db.close();
  
  console.log('\n✅ Database check complete!');
  console.log('\n💡 TIP: If DB Browser shows empty, click "Write Changes" or refresh (F5)');
  console.log('   The database is using WAL mode, so changes may not be visible immediately.');
  
} catch (error) {
  console.error('❌ Error:', error.message);
}
