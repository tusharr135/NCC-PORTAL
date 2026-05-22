import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = process.env.SQLITE_DB_PATH || path.join(process.cwd(), 'data', 'ncc_portal.db');

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('synchronous = NORMAL');
    initializeTables();
  }
  return db;
}

// Force checkpoint to write WAL data to main database file
export function checkpointDatabase(): void {
  if (db) {
    db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').run();
    console.log('Database checkpoint completed - data written to main file');
  }
}

function initializeTables() {
  if (!db) return;

  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      password_hash TEXT,
      role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Enrollments table
  db.exec(`
    CREATE TABLE IF NOT EXISTS enrollments (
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
    )
  `);

  // Attendance table
  db.exec(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      cadet_id TEXT NOT NULL,
      full_name TEXT NOT NULL,
      regimental_no TEXT,
      ncc_year TEXT,
      status TEXT CHECK(status IN ('Present', 'Absent')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create indexes
  db.exec(`CREATE INDEX IF NOT EXISTS idx_enrollments_email ON enrollments(email)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_enrollments_status ON enrollments(status)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_attendance_cadet ON attendance(cadet_id)`);

  console.log('SQLite tables initialized');
}

export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}

// User operations
export const userOperations = {
  create: (user: { id: string; email: string; full_name: string; password_hash?: string; role?: string }) => {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO users (id, email, full_name, password_hash, role)
      VALUES (?, ?, ?, ?, ?)
    `);
    return stmt.run(user.id, user.email, user.full_name, user.password_hash || null, user.role || 'user');
  },

  findByEmail: (email: string) => {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email);
  },

  findById: (id: string) => {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    return stmt.get(id);
  },

  getAll: () => {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM users ORDER BY created_at DESC');
    return stmt.all();
  }
};

// Enrollment operations
export const enrollmentOperations = {
  create: (enrollment: {
    id: string;
    user_id?: string;
    full_name: string;
    email: string;
    phone: string;
    aadhaar_number: string;
    college_id?: string;
    dob: string;
    gender: string;
    blood_group: string;
    address: string;
    ncc_year: string;
    regimental_no?: string;
    documents?: string;
    status?: string;
  }) => {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO enrollments (
        id, user_id, full_name, email, phone, aadhaar_number, college_id,
        dob, gender, blood_group, address, ncc_year, regimental_no, documents, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      enrollment.id,
      enrollment.user_id || null,
      enrollment.full_name,
      enrollment.email,
      enrollment.phone,
      enrollment.aadhaar_number,
      enrollment.college_id || null,
      enrollment.dob,
      enrollment.gender,
      enrollment.blood_group,
      enrollment.address,
      enrollment.ncc_year,
      enrollment.regimental_no || null,
      enrollment.documents || '{}',
      enrollment.status || 'pending'
    );
    // Force checkpoint to write WAL to main database file
    db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').run();
    return result;
  },

  getAll: () => {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM enrollments ORDER BY created_at DESC');
    return stmt.all();
  },

  getByEmail: (email: string) => {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM enrollments WHERE email = ? ORDER BY created_at DESC');
    return stmt.all(email);
  },

  getById: (id: string) => {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM enrollments WHERE id = ?');
    return stmt.get(id);
  },

  updateStatus: (id: string, status: string) => {
    const db = getDatabase();
    const stmt = db.prepare(`
      UPDATE enrollments 
      SET status = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    const result = stmt.run(status, id);
    // Force checkpoint to write WAL to main database file
    db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').run();
    return result;
  },

  delete: (id: string) => {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM enrollments WHERE id = ?');
    const result = stmt.run(id);
    // Force checkpoint to write WAL to main database file
    db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').run();
    return result;
  }
};

// Attendance operations
export const attendanceOperations = {
  create: (record: {
    date: string;
    cadet_id: string;
    full_name: string;
    regimental_no?: string;
    ncc_year?: string;
    status: 'Present' | 'Absent';
  }) => {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO attendance (date, cadet_id, full_name, regimental_no, ncc_year, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      record.date,
      record.cadet_id,
      record.full_name,
      record.regimental_no || null,
      record.ncc_year || null,
      record.status
    );
  },

  getByDate: (date: string) => {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM attendance WHERE date = ?');
    return stmt.all(date);
  },

  getByCadet: (cadet_id: string) => {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM attendance WHERE cadet_id = ? ORDER BY date DESC');
    return stmt.all(cadet_id);
  },

  getAll: () => {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM attendance ORDER BY date DESC, created_at DESC');
    return stmt.all();
  },

  deleteByDate: (date: string) => {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM attendance WHERE date = ?');
    return stmt.run(date);
  }
};

export default {
  getDatabase,
  closeDatabase,
  userOperations,
  enrollmentOperations,
  attendanceOperations
};
