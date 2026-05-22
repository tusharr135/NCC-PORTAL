# Enrollment Flow - Fixed Architecture

## Complete Enrollment Submission Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER FILLS ENROLLMENT FORM                    │
│  - Personal Details (Name, Email, Phone, Aadhaar, etc.)        │
│  - Documents (Photo, Aadhaar, Passbook, Certificates)          │
│  - All documents converted to Base64 format                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              FRONTEND: EnrollmentForm.tsx                        │
│  - Validates all fields                                         │
│  - Converts files to Base64                                     │
│  - Calls onSubmit(enrollmentData)                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              FRONTEND: AppContent.tsx                            │
│  handleEnroll() function:                                       │
│  1. Formats data for API                                        │
│  2. Sends POST to /api/enrollments                             │
│  3. Handles response                                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              NETWORK: HTTP POST REQUEST                          │
│  URL: http://localhost:3000/api/enrollments                    │
│  Method: POST                                                   │
│  Headers: Content-Type: application/json                       │
│  Body: JSON with Base64 documents (up to 50MB) ✅              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              BACKEND: server.ts                                  │
│  Express Middleware:                                            │
│  ✅ app.use(express.json({ limit: '50mb' }))                   │
│  ✅ app.use(express.urlencoded({ limit: '50mb' }))             │
│  - Accepts large payloads (FIXED!)                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              BACKEND: POST /api/enrollments                      │
│  1. Receives enrollment data                                    │
│  2. Logs submission details                                     │
│  3. Calls enrollmentOperations.create()                        │
│  4. Returns success response                                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              DATABASE: lib/sqlite.ts                             │
│  enrollmentOperations.create():                                 │
│  1. Prepares SQL INSERT statement                               │
│  2. Inserts data into enrollments table                         │
│  3. Executes PRAGMA wal_checkpoint(TRUNCATE)                   │
│  4. Returns result                                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              SQLITE DATABASE                                     │
│  File: data/ncc_portal.db                                       │
│  Table: enrollments                                             │
│  - Data written to disk ✅                                      │
│  - WAL checkpoint completed ✅                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              BACKEND: Checkpoint API                             │
│  POST /api/checkpoint                                           │
│  - Forces WAL data to main database file                        │
│  - Ensures data persistence                                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              FRONTEND: Success Response                          │
│  1. Updates local state                                         │
│  2. Saves to localStorage (backup)                              │
│  3. Shows success toast ✅                                      │
│  4. Displays success page                                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              USER SEES SUCCESS MESSAGE                           │
│  "✅ Enrollment submitted successfully!"                        │
│  - Auto-redirect to home page after 3 seconds                   │
│  - Enrollment visible in admin dashboard                        │
└─────────────────────────────────────────────────────────────────┘
```

## Key Fix Applied

### ❌ BEFORE (Not Working)
```typescript
// Default Express configuration
app.use(express.json()); // Max 100KB only
```

**Problem**: Base64-encoded documents exceeded 100KB limit
**Error**: `PayloadTooLargeError: request entity too large`
**Result**: Enrollment failed, saved only to localStorage

### ✅ AFTER (Working)
```typescript
// Increased body size limit
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
```

**Solution**: Increased limit to 50MB
**Result**: Enrollment saves successfully to database
**Status**: ✅ WORKING

## Data Flow Details

### 1. Form Data Structure
```javascript
{
  id: "abc123",
  fullName: "John Doe",
  email: "john@example.com",
  phone: "9876543210",
  aadhaarNumber: "123456789012",
  collegeId: "COL123",
  dob: "2005-01-01",
  gender: "male",
  bloodGroup: "O+",
  address: "123 Main St, City",
  nccYear: "1st Year",
  documents: {
    photo: "data:image/jpeg;base64,/9j/4AAQ...",
    aadhaarCard: "data:image/jpeg;base64,/9j/4AAQ...",
    passbook: "data:image/jpeg;base64,/9j/4AAQ...",
    collegeIdCard: "data:image/jpeg;base64,/9j/4AAQ...",
    certificate10th: "data:image/jpeg;base64,/9j/4AAQ...",
    certificate12th: "data:image/jpeg;base64,/9j/4AAQ..."
  },
  status: "pending"
}
```

### 2. API Request Format
```javascript
POST /api/enrollments
Content-Type: application/json

{
  id: "abc123",
  user_id: null,
  full_name: "John Doe",
  email: "john@example.com",
  phone: "9876543210",
  aadhaar_number: "123456789012",
  college_id: "COL123",
  dob: "2005-01-01",
  gender: "male",
  blood_group: "O+",
  address: "123 Main St, City",
  ncc_year: "1st Year",
  regimental_no: "",
  documents: "{\"photo\":\"data:image/jpeg;base64,...\"}",
  status: "pending"
}
```

### 3. Database Record
```sql
INSERT INTO enrollments (
  id, user_id, full_name, email, phone, aadhaar_number,
  college_id, dob, gender, blood_group, address, ncc_year,
  regimental_no, documents, status
) VALUES (
  'abc123', NULL, 'John Doe', 'john@example.com', '9876543210',
  '123456789012', 'COL123', '2005-01-01', 'male', 'O+',
  '123 Main St, City', '1st Year', '', '{"photo":"data:image/jpeg;base64,..."}',
  'pending'
);
```

## Error Handling

### Success Path ✅
```
Form Submit → API Call → Database Save → Checkpoint → Success Message
```

### Error Path (with Fallback) ⚠️
```
Form Submit → API Call → Error → Save to localStorage → Error Message
```

### Error Messages
- ✅ Success: "Enrollment submitted successfully!"
- ❌ Error: "Database error: [specific error]. Saved locally as backup."

## Verification Points

1. ✅ Server accepts large payloads (50MB)
2. ✅ API endpoint processes request
3. ✅ Database saves enrollment
4. ✅ WAL checkpoint completes
5. ✅ Success response returned
6. ✅ UI shows success message
7. ✅ Data appears in admin dashboard

## Testing Commands

```bash
# Start server
npm run dev

# Test API directly
node test-enrollment-api.js

# Check database
sqlite3 data/ncc_portal.db "SELECT COUNT(*) FROM enrollments;"
```

---

**Status**: ✅ FULLY OPERATIONAL
**Last Updated**: March 13, 2026
