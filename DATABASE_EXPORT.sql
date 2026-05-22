-- NCC Portal Database Export
-- Generated: 2026-03-09T05:48:58.466Z
-- Database: C:\Users\omdho\Downloads\ncc-unit-portal (4)\data\ncc_portal.db

-- ============================================
-- TABLE SCHEMAS
-- ============================================

CREATE TABLE users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      password_hash TEXT,
      role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

CREATE TABLE enrollments (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      aadhaar_number TEXT NOT NULL,
      college_id TEXT,
      dob TEXT NOT NULL,
      gender TEXT CHECK(gender IN ('male', 'female', 'other')),
      blood_group TEXT NOT NULL,
      address TEXT NOT NULL,
      ncc_year TEXT CHECK(ncc_year IN ('1st Year', '2nd Year', '3rd Year')),
      regimental_no TEXT,
      documents TEXT,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'archived')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

CREATE TABLE attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      cadet_id TEXT NOT NULL,
      full_name TEXT NOT NULL,
      regimental_no TEXT,
      ncc_year TEXT,
      status TEXT CHECK(status IN ('Present', 'Absent')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

-- ============================================
-- TABLE DATA
-- ============================================

-- ENROLLMENTS (4 records)
INSERT INTO enrollments VALUES ('test-1773035031692', NULL, 'Test Student', 'test@student.edu', '9876543210', '123456789012', 'COL123', '2005-01-15', 'male', 'O+', '123 Test Street, Test City', '1st Year', 'REG1773035031692', '{}', 'pending', '2026-03-09 05:43:51', '2026-03-09 05:43:51');
INSERT INTO enrollments VALUES ('enroll-001', 'user-002', 'John Doe', 'john@student.edu', '9876543210', '123456789012', 'COL2024001', '2002-05-15', 'male', 'O+', '123 Main Street, Palghar, Maharashtra', '1st Year', 'MH/2024/001', '{"photo":"photo1.jpg","aadhaar_card":"aadhaar1.pdf","passbook":"passbook1.pdf","college_id_card":"college_id1.jpg","certificate_10th":"10th_cert.pdf","certificate_12th":"12th_cert.pdf"}', 'approved', '2026-03-08 19:19:26', '2026-03-08 19:19:26');
INSERT INTO enrollments VALUES ('enroll-002', 'user-003', 'Jane Smith', 'jane@student.edu', '9876543211', '123456789013', 'COL2024002', '2003-03-20', 'female', 'A+', '456 Park Avenue, Palghar, Maharashtra', '2nd Year', 'MH/2024/002', '{"photo":"photo2.jpg","aadhaar_card":"aadhaar2.pdf","passbook":"passbook2.pdf","college_id_card":"college_id2.jpg","certificate_10th":"10th_cert2.pdf","certificate_12th":"12th_cert2.pdf"}', 'pending', '2026-03-08 19:19:26', '2026-03-08 19:19:26');
INSERT INTO enrollments VALUES ('enroll-003', NULL, 'Rahul Kumar', 'rahul@student.edu', '9876543212', '123456789014', 'COL2024003', '2001-11-10', 'male', 'B+', '789 College Road, Palghar, Maharashtra', '3rd Year', 'MH/2024/003', '{"photo":"photo3.jpg","aadhaar_card":"aadhaar3.pdf","passbook":"passbook3.pdf","college_id_card":"college_id3.jpg","certificate_10th":"10th_cert3.pdf","certificate_12th":"12th_cert3.pdf"}', 'rejected', '2026-03-08 19:19:26', '2026-03-08 19:19:26');

-- USERS (3 records)
INSERT INTO users VALUES ('user-001', 'admin@ncc.edu', 'Admin User', NULL, 'admin', '2026-03-08 19:19:26');
INSERT INTO users VALUES ('user-002', 'john@student.edu', 'John Doe', NULL, 'user', '2026-03-08 19:19:26');
INSERT INTO users VALUES ('user-003', 'jane@student.edu', 'Jane Smith', NULL, 'user', '2026-03-08 19:19:26');

-- ATTENDANCE (5 records)
INSERT INTO attendance VALUES (5, '2024-03-02', 'enroll-002', 'Jane Smith', 'MH/2024/002', '2nd Year', 'Absent', '2026-03-08 19:19:26');
INSERT INTO attendance VALUES (4, '2024-03-02', 'enroll-001', 'John Doe', 'MH/2024/001', '1st Year', 'Present', '2026-03-08 19:19:26');
INSERT INTO attendance VALUES (3, '2024-03-01', 'enroll-003', 'Rahul Kumar', 'MH/2024/003', '3rd Year', 'Absent', '2026-03-08 19:19:26');
INSERT INTO attendance VALUES (2, '2024-03-01', 'enroll-002', 'Jane Smith', 'MH/2024/002', '2nd Year', 'Present', '2026-03-08 19:19:26');
INSERT INTO attendance VALUES (1, '2024-03-01', 'enroll-001', 'John Doe', 'MH/2024/001', '1st Year', 'Present', '2026-03-08 19:19:26');
