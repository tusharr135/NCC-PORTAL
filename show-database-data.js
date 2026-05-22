import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'data', 'ncc_portal.db');
const db = new Database(dbPath);

console.log('\n');
console.log('═'.repeat(100));
console.log('                    NCC PORTAL - DATABASE DEMONSTRATION');
console.log('                    Showing Data Stored in SQLite Database');
console.log('═'.repeat(100));
console.log('\n');

// Database Information
console.log('📂 DATABASE FILE INFORMATION');
console.log('─'.repeat(100));
const stats = fs.statSync(dbPath);
console.log(`   Location: ${dbPath}`);
console.log(`   Size: ${stats.size} bytes (${(stats.size / 1024).toFixed(2)} KB)`);
console.log(`   Last Modified: ${stats.mtime.toLocaleString()}`);
console.log(`   Database Type: SQLite 3`);
console.log('\n');

// Tables Information
console.log('📊 DATABASE TABLES');
console.log('─'.repeat(100));
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all();
console.log(`   Total Tables: ${tables.length}`);
tables.forEach((table, i) => {
  const count = db.prepare(`SELECT COUNT(*) as count FROM ${table.name}`).get();
  console.log(`   ${i + 1}. ${table.name.toUpperCase()} - ${count.count} records`);
});
console.log('\n');

// ENROLLMENTS TABLE
console.log('═'.repeat(100));
console.log('                              ENROLLMENTS TABLE');
console.log('═'.repeat(100));
console.log('\n');

const enrollments = db.prepare(`
  SELECT 
    id,
    full_name,
    email,
    phone,
    aadhaar_number,
    college_id,
    dob,
    gender,
    blood_group,
    ncc_year,
    regimental_no,
    status,
    created_at
  FROM enrollments 
  ORDER BY created_at DESC
`).all();

console.log(`Total Enrollments: ${enrollments.length}\n`);

enrollments.forEach((e, index) => {
  console.log(`┌${'─'.repeat(98)}┐`);
  console.log(`│ ENROLLMENT #${index + 1}`.padEnd(99) + '│');
  console.log(`├${'─'.repeat(98)}┤`);
  console.log(`│ ID: ${e.id}`.padEnd(99) + '│');
  console.log(`│ Full Name: ${e.full_name}`.padEnd(99) + '│');
  console.log(`│ Email: ${e.email}`.padEnd(99) + '│');
  console.log(`│ Phone: ${e.phone}`.padEnd(99) + '│');
  console.log(`│ Aadhaar: ${e.aadhaar_number}`.padEnd(99) + '│');
  console.log(`│ College ID: ${e.college_id || 'N/A'}`.padEnd(99) + '│');
  console.log(`│ Date of Birth: ${e.dob}`.padEnd(99) + '│');
  console.log(`│ Gender: ${e.gender}`.padEnd(99) + '│');
  console.log(`│ Blood Group: ${e.blood_group}`.padEnd(99) + '│');
  console.log(`│ NCC Year: ${e.ncc_year}`.padEnd(99) + '│');
  console.log(`│ Regimental No: ${e.regimental_no || 'Not Assigned'}`.padEnd(99) + '│');
  console.log(`│ Status: ${e.status.toUpperCase()}`.padEnd(99) + '│');
  console.log(`│ Enrolled On: ${e.created_at}`.padEnd(99) + '│');
  console.log(`└${'─'.repeat(98)}┘`);
  console.log('\n');
});

// USERS TABLE
console.log('═'.repeat(100));
console.log('                                 USERS TABLE');
console.log('═'.repeat(100));
console.log('\n');

const users = db.prepare('SELECT id, email, full_name, role, created_at FROM users ORDER BY created_at DESC').all();
console.log(`Total Users: ${users.length}\n`);

users.forEach((u, index) => {
  console.log(`${index + 1}. ${u.full_name}`);
  console.log(`   ID: ${u.id}`);
  console.log(`   Email: ${u.email}`);
  console.log(`   Role: ${u.role.toUpperCase()}`);
  console.log(`   Created: ${u.created_at}`);
  console.log('');
});

// ATTENDANCE TABLE
console.log('═'.repeat(100));
console.log('                              ATTENDANCE TABLE');
console.log('═'.repeat(100));
console.log('\n');

const attendance = db.prepare('SELECT * FROM attendance ORDER BY date DESC, created_at DESC LIMIT 10').all();
console.log(`Total Attendance Records: ${db.prepare('SELECT COUNT(*) as count FROM attendance').get().count}`);
console.log(`Showing Latest 10 Records:\n`);

attendance.forEach((a, index) => {
  console.log(`${index + 1}. ${a.full_name} (${a.regimental_no || 'N/A'})`);
  console.log(`   Date: ${a.date}`);
  console.log(`   Status: ${a.status}`);
  console.log(`   Year: ${a.ncc_year || 'N/A'}`);
  console.log('');
});

// STATISTICS
console.log('═'.repeat(100));
console.log('                              DATABASE STATISTICS');
console.log('═'.repeat(100));
console.log('\n');

const enrollmentStats = db.prepare(`
  SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
    SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
  FROM enrollments
`).get();

console.log('📊 Enrollment Statistics:');
console.log(`   Total Applications: ${enrollmentStats.total}`);
console.log(`   ⏳ Pending: ${enrollmentStats.pending}`);
console.log(`   ✅ Approved: ${enrollmentStats.approved}`);
console.log(`   ❌ Rejected: ${enrollmentStats.rejected}`);
console.log('\n');

const yearStats = db.prepare(`
  SELECT ncc_year, COUNT(*) as count 
  FROM enrollments 
  GROUP BY ncc_year
`).all();

console.log('📚 Enrollments by Year:');
yearStats.forEach(stat => {
  console.log(`   ${stat.ncc_year}: ${stat.count} cadets`);
});
console.log('\n');

const genderStats = db.prepare(`
  SELECT gender, COUNT(*) as count 
  FROM enrollments 
  GROUP BY gender
`).all();

console.log('👥 Enrollments by Gender:');
genderStats.forEach(stat => {
  console.log(`   ${stat.gender.charAt(0).toUpperCase() + stat.gender.slice(1)}: ${stat.count}`);
});
console.log('\n');

// VERIFICATION
console.log('═'.repeat(100));
console.log('                              DATABASE VERIFICATION');
console.log('═'.repeat(100));
console.log('\n');

const integrity = db.prepare('PRAGMA integrity_check').get();
console.log(`✅ Database Integrity: ${integrity.integrity_check}`);

const pageCount = db.prepare('PRAGMA page_count').get();
const pageSize = db.prepare('PRAGMA page_size').get();
const dbSize = pageCount.page_count * pageSize.page_size;
console.log(`📦 Database Size: ${dbSize} bytes (${(dbSize / 1024).toFixed(2)} KB)`);

console.log(`🔒 Journal Mode: ${db.prepare('PRAGMA journal_mode').get().journal_mode}`);
console.log(`⚡ Synchronous: ${db.prepare('PRAGMA synchronous').get().synchronous}`);

console.log('\n');
console.log('═'.repeat(100));
console.log('                    ✅ DATABASE DEMONSTRATION COMPLETE');
console.log('                    All data is successfully stored in SQLite');
console.log('═'.repeat(100));
console.log('\n');

db.close();
