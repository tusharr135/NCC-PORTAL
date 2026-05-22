import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'data', 'ncc_portal.db');
const db = new Database(dbPath);

// Get all data
const enrollments = db.prepare('SELECT * FROM enrollments ORDER BY created_at DESC').all();
const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
const attendance = db.prepare('SELECT * FROM attendance ORDER BY date DESC LIMIT 20').all();

const stats = db.prepare(`
  SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
    SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
  FROM enrollments
`).get();

// Generate HTML Report
const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NCC Portal - Database Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 40px 20px;
            color: #333;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #1e3a8a 0%, #dc2626 100%);
            color: white;
            padding: 60px 40px;
            text-align: center;
        }
        .header h1 {
            font-size: 48px;
            font-weight: 900;
            margin-bottom: 10px;
            text-transform: uppercase;
            letter-spacing: 2px;
        }
        .header p {
            font-size: 18px;
            opacity: 0.9;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 30px;
            padding: 40px;
            background: #f8fafc;
        }
        .stat-card {
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            text-align: center;
            border-left: 5px solid;
        }
        .stat-card.total { border-color: #3b82f6; }
        .stat-card.pending { border-color: #eab308; }
        .stat-card.approved { border-color: #22c55e; }
        .stat-card.rejected { border-color: #ef4444; }
        .stat-card h3 {
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #64748b;
            margin-bottom: 10px;
        }
        .stat-card .number {
            font-size: 48px;
            font-weight: 900;
            color: #1e293b;
        }
        .section {
            padding: 40px;
        }
        .section-title {
            font-size: 32px;
            font-weight: 900;
            margin-bottom: 30px;
            color: #1e3a8a;
            border-bottom: 4px solid #dc2626;
            padding-bottom: 10px;
        }
        .table-container {
            overflow-x: auto;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        table {
            width: 100%;
            border-collapse: collapse;
            background: white;
        }
        thead {
            background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
            color: white;
        }
        th {
            padding: 15px;
            text-align: left;
            font-weight: 700;
            text-transform: uppercase;
            font-size: 12px;
            letter-spacing: 1px;
        }
        td {
            padding: 15px;
            border-bottom: 1px solid #e2e8f0;
        }
        tbody tr:hover {
            background: #f1f5f9;
        }
        .badge {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
        }
        .badge.pending { background: #fef3c7; color: #92400e; }
        .badge.approved { background: #d1fae5; color: #065f46; }
        .badge.rejected { background: #fee2e2; color: #991b1b; }
        .badge.admin { background: #dbeafe; color: #1e40af; }
        .badge.user { background: #e0e7ff; color: #3730a3; }
        .footer {
            background: #1e293b;
            color: white;
            padding: 30px;
            text-align: center;
        }
        .timestamp {
            background: #f1f5f9;
            padding: 20px;
            text-align: center;
            font-size: 14px;
            color: #64748b;
        }
        @media print {
            body { background: white; padding: 0; }
            .container { box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎖️ NCC Portal Database Report</h1>
            <p>Complete Data Storage Demonstration - SQLite Database</p>
            <p style="margin-top: 10px; font-size: 14px;">SD Palghar NCC Unit | 3 Maharashtra Battalion</p>
        </div>

        <div class="timestamp">
            📅 Report Generated: ${new Date().toLocaleString()} | 
            📂 Database: data/ncc_portal.db | 
            💾 Size: ${(fs.statSync(dbPath).size / 1024).toFixed(2)} KB
        </div>

        <div class="stats">
            <div class="stat-card total">
                <h3>Total Applications</h3>
                <div class="number">${stats.total}</div>
            </div>
            <div class="stat-card pending">
                <h3>Pending Review</h3>
                <div class="number">${stats.pending}</div>
            </div>
            <div class="stat-card approved">
                <h3>Approved</h3>
                <div class="number">${stats.approved}</div>
            </div>
            <div class="stat-card rejected">
                <h3>Rejected</h3>
                <div class="number">${stats.rejected}</div>
            </div>
        </div>

        <div class="section">
            <h2 class="section-title">📋 Enrollment Records</h2>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Full Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>College ID</th>
                            <th>NCC Year</th>
                            <th>Reg No</th>
                            <th>Status</th>
                            <th>Enrolled On</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${enrollments.map((e, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td><strong>${e.full_name}</strong></td>
                            <td>${e.email}</td>
                            <td>${e.phone}</td>
                            <td>${e.college_id || 'N/A'}</td>
                            <td>${e.ncc_year}</td>
                            <td>${e.regimental_no || 'Not Assigned'}</td>
                            <td><span class="badge ${e.status}">${e.status.toUpperCase()}</span></td>
                            <td>${new Date(e.created_at).toLocaleDateString()}</td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="section" style="background: #f8fafc;">
            <h2 class="section-title">👥 User Accounts</h2>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Full Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Created On</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map((u, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td><strong>${u.full_name}</strong></td>
                            <td>${u.email}</td>
                            <td><span class="badge ${u.role}">${u.role.toUpperCase()}</span></td>
                            <td>${new Date(u.created_at).toLocaleDateString()}</td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="section">
            <h2 class="section-title">📅 Attendance Records (Latest 20)</h2>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Date</th>
                            <th>Cadet Name</th>
                            <th>Regimental No</th>
                            <th>Year</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${attendance.map((a, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${a.date}</td>
                            <td><strong>${a.full_name}</strong></td>
                            <td>${a.regimental_no || 'N/A'}</td>
                            <td>${a.ncc_year || 'N/A'}</td>
                            <td>${a.status === 'Present' ? '✅ Present' : '❌ Absent'}</td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="footer">
            <p style="font-size: 18px; font-weight: 700; margin-bottom: 10px;">
                ✅ All Data Successfully Stored in SQLite Database
            </p>
            <p style="font-size: 14px; opacity: 0.8;">
                This report demonstrates that the NCC Portal is storing all enrollment, user, and attendance data in a SQLite database.
            </p>
            <p style="font-size: 12px; opacity: 0.6; margin-top: 20px;">
                Database Location: data/ncc_portal.db | Technology: SQLite 3 with WAL mode
            </p>
        </div>
    </div>
</body>
</html>
`;

// Write HTML file
fs.writeFileSync('DATABASE_REPORT.html', html);
console.log('✅ Database report generated: DATABASE_REPORT.html');
console.log('📂 Open this file in your browser to see the visual report');

db.close();
