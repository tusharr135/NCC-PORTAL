# NCC Portal Database Information

## 📊 Current Database Status

Your SQLite database is **NOT EMPTY** - it contains data!

### Database Location:
```
data/ncc_portal.db
```

### Current Data:
- **4 Enrollments** (1 approved, 2 pending, 1 rejected)
- **3 Users** (1 admin, 2 regular users)
- **5 Attendance Records**

## 📋 Enrollment Records:

1. **John Doe** - Approved ✅
   - Email: john@student.edu
   - Year: 1st Year
   - Regimental No: MH/2024/001

2. **Jane Smith** - Pending ⏳
   - Email: jane@student.edu
   - Year: 2nd Year
   - Regimental No: MH/2024/002

3. **Rahul Kumar** - Rejected ❌
   - Email: rahul@student.edu
   - Year: 3rd Year
   - Regimental No: MH/2024/003

4. **Test Student** - Pending ⏳
   - Email: test@student.edu
   - Year: 1st Year
   - Regimental No: REG1773035031692

## 📁 Important Files:

1. **data/ncc_portal.db** - Main SQLite database (binary file)
2. **DATABASE_EXPORT.sql** - Full SQL export with all data
3. **QUICK_FIX.sql** - Useful SQL queries and commands
4. **ENROLLMENT_SYSTEM_STATUS.md** - System status and testing guide

## ⚠️ Important Note:

The file `QUICK_FIX.sql` was empty before - I've now filled it with useful SQL queries.
The actual database is `data/ncc_portal.db` (a binary file, not readable as text).

## 🔍 How to View Database:

### Option 1: Use the exported SQL file
Open `DATABASE_EXPORT.sql` to see all data in SQL format

### Option 2: Use the web interface
1. Go to http://localhost:3000
2. Login as admin (admin@nccportal.com / SDPALGHAR@123)
3. Navigate to "Enroll Requests"

### Option 3: Use API endpoints
```bash
curl http://localhost:3000/api/enrollments
```

## ✅ System is Working!

Your enrollment system is fully functional and saving data correctly.
