// Complete Database Viewer - Shows ALL data in ncc_portal.db
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, 'data', 'ncc_portal.db');

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║         NCC PORTAL DATABASE - COMPLETE DATA VIEW              ║');
console.log('╚════════════════════════════════════════════════════════════════╝');
console.log('');
console.log('Database Location:', DB_PATH);
console.log('File Size:', (fs.statSync(DB_PATH).size / 1024).toFixed(2), 'KB');
console.log('');

try {
  const db = new Database(DB_PATH);
  
  // Force checkpoint to ensure all data is in main file
  console.log('⏳ Forcing database checkpoint...');
  db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').run();
  console.log('✅ Checkpoint complete - all data written to main file');
  console.log('');
  
  // ==================== ENROLLMENTS ====================
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║                        ENROLLMENTS                             ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');
  
  const enrollments = db.prepare('SELECT * FROM enrollments ORDER BY created_at DESC').all();
  console.log(`Total Enrollments: ${enrollments.length}`);
  console.log('');
  
  if (enrollments.length > 0) {
    enrollments.forEach((e, i) => {
      console.log(`${i + 1}. ${e.full_name}`);
      console.log(`   Email: ${e.email}`);
      console.log(`   Phone: ${e.phone}`);
      console.log(`   College ID: ${e.college_id || 'N/A'}`);
      console.log(`   NCC Year: ${e.ncc_year}`);
      console.log(`   Regimental No: ${e.regimental_no || 'N/A'}`);
      console.log(`   Status: ${e.status}`);
      console.log(`   Created: ${e.created_at}`);
      console.log('   ' + '─'.repeat(60));
    });
  } else {
    console.log('   No enrollments found.');
  }
  console.log('');
  
  // ==================== USERS ====================
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║                           USERS                                ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');
  
  const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
  console.log(`Total Users: ${users.length}`);
  console.log('');
  
  if (users.length > 0) {
    users.forEach((u, i) => {
      console.log(`${i + 1}. ${u.full_name}`);
      console.log(`   Email: ${u.email}`);
      console.log(`   Role: ${u.role.toUpperCase()}`);
      console.log(`   ID: ${u.id}`);
      console.log(`   Created: ${u.created_at}`);
      console.log('   ' + '─'.repeat(60));
    });
  } else {
    console.log('   No users found.');
  }
  console.log('');
  
  // ==================== ATTENDANCE ====================
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║                         ATTENDANCE                             ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');
  
  const attendance = db.prepare('SELECT * FROM attendance ORDER BY date DESC, created_at DESC').all();
  console.log(`Total Attendance Records: ${attendance.length}`);
  console.log('');
  
  if (attendance.length > 0) {
    // Group by date
    const byDate = {};
    attendance.forEach(a => {
      if (!byDate[a.date]) byDate[a.date] = [];
      byDate[a.date].push(a);
    });
    
    Object.keys(byDate).sort().reverse().forEach(date => {
      const records = byDate[date];
      const present = records.filter(r => r.status === 'Present').length;
      const absent = records.filter(r => r.status === 'Absent').length;
      
      console.log(`📅 Date: ${date}`);
      console.log(`   Total: ${records.length} | Present: ${present} | Absent: ${absent}`);
      console.log('');
      
      records.forEach((a, i) => {
        console.log(`   ${i + 1}. ${a.full_name} - ${a.status}`);
        console.log(`      Reg No: ${a.regimental_no || 'N/A'} | Year: ${a.ncc_year || 'N/A'}`);
      });
      console.log('   ' + '─'.repeat(60));
    });
  } else {
    console.log('   No attendance records found.');
  }
  console.log('');
  
  // ==================== SUMMARY ====================
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║                          SUMMARY                               ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`📊 Total Enrollments: ${enrollments.length}`);
  console.log(`👥 Total Users: ${users.length}`);
  console.log(`📋 Total Attendance Records: ${attendance.length}`);
  console.log(`💾 Database Size: ${(fs.statSync(DB_PATH).size / 1024).toFixed(2)} KB`);
  console.log('');
  
  // ==================== EXPORT TO JSON ====================
  console.log('💾 Exporting data to JSON files...');
  
  const exportData = {
    enrollments: enrollments,
    users: users.map(u => ({ ...u, password_hash: undefined })), // Remove password hash
    attendance: attendance,
    exported_at: new Date().toISOString(),
    total_records: enrollments.length + users.length + attendance.length
  };
  
  fs.writeFileSync('database-export.json', JSON.stringify(exportData, null, 2));
  console.log('✅ Exported to: database-export.json');
  console.log('');
  
  // ==================== EXPORT TO CSV ====================
  console.log('📄 Exporting to CSV files...');
  
  // Enrollments CSV
  if (enrollments.length > 0) {
    let csv = 'ID,Full Name,Email,Phone,College ID,NCC Year,Regimental No,Status,Created At\n';
    enrollments.forEach(e => {
      csv += `"${e.id}","${e.full_name}","${e.email}","${e.phone}","${e.college_id || ''}","${e.ncc_year}","${e.regimental_no || ''}","${e.status}","${e.created_at}"\n`;
    });
    fs.writeFileSync('enrollments-export.csv', csv);
    console.log('✅ Enrollments exported to: enrollments-export.csv');
  }
  
  // Users CSV
  if (users.length > 0) {
    let csv = 'ID,Full Name,Email,Role,Created At\n';
    users.forEach(u => {
      csv += `"${u.id}","${u.full_name}","${u.email}","${u.role}","${u.created_at}"\n`;
    });
    fs.writeFileSync('users-export.csv', csv);
    console.log('✅ Users exported to: users-export.csv');
  }
  
  // Attendance CSV
  if (attendance.length > 0) {
    let csv = 'Date,Cadet Name,Regimental No,NCC Year,Status,Recorded At\n';
    attendance.forEach(a => {
      csv += `"${a.date}","${a.full_name}","${a.regimental_no || ''}","${a.ncc_year || ''}","${a.status}","${a.created_at}"\n`;
    });
    fs.writeFileSync('attendance-export.csv', csv);
    console.log('✅ Attendance exported to: attendance-export.csv');
  }
  
  console.log('');
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║                    DATABASE VIEW COMPLETE                      ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log('✅ All data has been displayed and exported!');
  console.log('✅ Database file now contains all data (checkpoint completed)');
  console.log('');
  console.log('📁 Files created:');
  console.log('   - database-export.json (Complete data in JSON format)');
  console.log('   - enrollments-export.csv (Enrollments in CSV format)');
  console.log('   - users-export.csv (Users in CSV format)');
  console.log('   - attendance-export.csv (Attendance in CSV format)');
  console.log('');
  
  db.close();
  
} catch (error) {
  console.error('❌ ERROR:', error.message);
  console.error('Stack:', error.stack);
  process.exit(1);
}
