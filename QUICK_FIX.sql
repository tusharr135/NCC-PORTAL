-- NCC Portal - Quick SQL Reference
-- This file contains useful SQL queries for the SQLite database
-- Database location: data/ncc_portal.db

-- ============================================
-- VIEW ALL DATA
-- ============================================

-- View all enrollments
SELECT id, full_name, email, status, ncc_year, created_at 
FROM enrollments 
ORDER BY created_at DESC;

-- View all users
SELECT id, email, full_name, role, created_at 
FROM users 
ORDER BY created_at DESC;

-- View all attendance records
SELECT date, full_name, regimental_no, status 
FROM attendance 
ORDER BY date DESC, created_at DESC;

-- ============================================
-- STATISTICS
-- ============================================

-- Count enrollments by status
SELECT 
    status,
    COUNT(*) as count
FROM enrollments
GROUP BY status;

-- Count enrollments by year
SELECT 
    ncc_year,
    COUNT(*) as count
FROM enrollments
GROUP BY ncc_year;

-- Total statistics
SELECT 
    COUNT(*) as total_enrollments,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
    SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
FROM enrollments;

-- ============================================
-- SEARCH QUERIES
-- ============================================

-- Find enrollment by email
SELECT * FROM enrollments WHERE email = 'john@student.edu';

-- Find enrollment by name (partial match)
SELECT * FROM enrollments WHERE full_name LIKE '%John%';

-- Find all pending enrollments
SELECT * FROM enrollments WHERE status = 'pending' ORDER BY created_at DESC;

-- Find all approved enrollments
SELECT * FROM enrollments WHERE status = 'approved' ORDER BY created_at DESC;

-- ============================================
-- UPDATE QUERIES
-- ============================================

-- Approve an enrollment (replace 'enroll-001' with actual ID)
UPDATE enrollments 
SET status = 'approved', updated_at = CURRENT_TIMESTAMP 
WHERE id = 'enroll-001';

-- Reject an enrollment
UPDATE enrollments 
SET status = 'rejected', updated_at = CURRENT_TIMESTAMP 
WHERE id = 'enroll-002';

-- Update regimental number
UPDATE enrollments 
SET regimental_no = 'MH/2024/NEW', updated_at = CURRENT_TIMESTAMP 
WHERE id = 'enroll-001';

-- ============================================
-- DELETE QUERIES (USE WITH CAUTION!)
-- ============================================

-- Delete a specific enrollment
-- DELETE FROM enrollments WHERE id = 'enroll-001';

-- Delete all rejected enrollments
-- DELETE FROM enrollments WHERE status = 'rejected';

-- Clear all attendance records
-- DELETE FROM attendance;

-- ============================================
-- MAINTENANCE QUERIES
-- ============================================

-- Check database integrity
PRAGMA integrity_check;

-- View database size
SELECT page_count * page_size as size FROM pragma_page_count(), pragma_page_size();

-- Optimize database (reclaim space)
VACUUM;

-- Force WAL checkpoint (write pending changes to main file)
PRAGMA wal_checkpoint(TRUNCATE);

-- ============================================
-- CURRENT DATABASE STATUS
-- ============================================

-- As of last check:
-- Total Enrollments: 4
--   - Approved: 1 (John Doe)
--   - Pending: 2 (Jane Smith, Test Student)
--   - Rejected: 1 (Rahul Kumar)
-- Total Users: 3
-- Total Attendance Records: 5

-- ============================================
-- HOW TO USE THIS FILE
-- ============================================

-- Option 1: Use with SQLite command line tool
-- sqlite3 data/ncc_portal.db < QUICK_FIX.sql

-- Option 2: Use with Node.js script
-- node check-database.js

-- Option 3: Use with DB Browser for SQLite
-- Open data/ncc_portal.db in DB Browser and run queries

-- Option 4: Use API endpoints
-- GET  http://localhost:3000/api/enrollments
-- POST http://localhost:3000/api/enrollments
-- PATCH http://localhost:3000/api/enrollments/:id/status
-- DELETE http://localhost:3000/api/enrollments/:id
