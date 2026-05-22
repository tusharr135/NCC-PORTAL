# ENROLLMENT FLOW TEST GUIDE

## Issue Summary
User reports that after submitting enrollment and approving in admin panel:
1. Data disappears from Unit Records
2. Data not showing in database
3. After submit, should redirect to home page

## Fixes Applied

### 1. Auto-Redirect After Enrollment Submission
**File**: `components/EnrollmentForm.tsx`
- Added automatic redirect to home page after 3 seconds
- Shows countdown message "Redirecting to home page in 3 seconds..."
- User can also click "Back to Home" button immediately

### 2. Enhanced Database Save on Enrollment
**File**: `components/AppContent.tsx` - `handleEnroll` function
- Saves to SQLite database FIRST (not localStorage)
- Forces database checkpoint to write WAL to main file
- Waits 100ms for database sync
- Reloads all enrollments from database after save
- Updates both state and localStorage with fresh database data
- Better error handling with detailed logging

### 3. Better Logging in Admin Dashboard
**File**: `components/AdminDashboard.tsx`
- Logs enrollment count and status breakdown on every update
- Tracks selected cadet updates
- Helps debug data visibility issues

## Complete Test Flow

### Step 1: Submit New Enrollment
1. Go to http://localhost:3000/login
2. Login with demo account: demo@nccportal.com / demo123
3. Click "Enroll Now" or go to /enroll
4. Fill out the enrollment form with test data:
   - Full Name: Test Cadet 123
   - Email: testcadet123@example.com
   - Phone: 9876543210
   - Aadhaar: 123456789012
   - DOB: 2005-01-01
   - Blood Group: O+
   - Address: Test Address
   - Upload all required documents (any images)
5. Click "Submit Registration"
6. **VERIFY**: Success message appears
7. **VERIFY**: Message shows "Redirecting to home page in 3 seconds..."
8. **VERIFY**: After 3 seconds, automatically redirected to home page (/)

### Step 2: Check Database Immediately
1. Open DB Browser for SQLite
2. Open file: `data/ncc_portal.db`
3. Go to "Browse Data" tab
4. Select table: `enrollments`
5. **VERIFY**: New record exists with:
   - full_name = "Test Cadet 123"
   - email = "testcadet123@example.com"
   - status = "pending"
   - created_at = current timestamp

### Step 3: Check Admin Unit Records
1. Go to http://localhost:3000/login
2. Login with admin: admin@nccportal.com / SDPALGHAR@123
3. Go to /admin (Unit Records)
4. **VERIFY**: "Test Cadet 123" appears in the list
5. **VERIFY**: Status badge shows "PENDING" (yellow)
6. **VERIFY**: Top shows correct counts (e.g., "Pending (1)")

### Step 4: Approve the Enrollment
1. Click on "Test Cadet 123" to view details
2. Click "Approve Registration" button
3. Confirm the approval
4. **VERIFY**: Toast notifications appear:
   - "📧 Sending approval email..."
   - "✅ Status updated to approved! Data refreshed."
   - "✉️ Approval email sent to..."
5. **VERIFY**: Status badge changes to "APPROVED" (green)
6. **VERIFY**: "Approve Registration" button changes to "Verified Cadet" (disabled)

### Step 5: Verify Data Persists in Unit Records
1. Stay on /admin page
2. **VERIFY**: "Test Cadet 123" is STILL VISIBLE in the list
3. Click "Approved (X)" filter tab
4. **VERIFY**: "Test Cadet 123" appears in approved list
5. Click "All Records (X)" tab
6. **VERIFY**: "Test Cadet 123" still appears
7. Click "Refresh" button
8. **VERIFY**: Data reloads and "Test Cadet 123" still visible

### Step 6: Verify Database After Approval
1. Go back to DB Browser for SQLite
2. Click "Refresh" or press F5
3. Go to "Browse Data" → `enrollments` table
4. Find "Test Cadet 123" record
5. **VERIFY**: status = "approved" (NOT "pending")
6. **VERIFY**: updated_at = recent timestamp
7. **VERIFY**: Record is NOT deleted

### Step 7: Check Database Dashboard
1. Go to http://localhost:3000/database
2. Click "Enrollments" tab
3. **VERIFY**: "Test Cadet 123" appears in the table
4. **VERIFY**: Status column shows "approved"
5. Search for "Test Cadet 123"
6. **VERIFY**: Record is found

## Expected Console Logs

### On Enrollment Submit:
```
📝 Submitting enrollment: Test Cadet 123 Status: pending
✅ Enrollment saved to SQLite database
✅ Database checkpoint completed
✅ Enrollments reloaded from database: X
```

### On Admin Dashboard Load:
```
📊 AdminDashboard: Enrollments updated, count: X
📊 Status breakdown: { pending: X, approved: X, rejected: X }
```

### On Approval:
```
Updating enrollment abc123 to status: approved
Enrollment status updated in SQLite to: approved
Database checkpoint completed - data written to main file
Reloading enrollments from database...
API response: { success: true, data: [...] }
Transformed enrollments: X
Updated enrollment: { id: 'abc123', status: 'approved', ... }
📊 AdminDashboard: Enrollments updated, count: X
📊 Status breakdown: { pending: X, approved: X, rejected: X }
📊 Selected cadet updated: Test Cadet 123 Status: approved
```

## Common Issues & Solutions

### Issue: Data disappears after approval
**Cause**: Filtering logic hiding approved records
**Solution**: Check status filter tabs - click "All Records" or "Approved"

### Issue: Database shows empty in DB Browser
**Cause**: WAL mode - data in .db-wal file not yet written to main .db file
**Solution**: Checkpoint is now automatic after every save/update

### Issue: Enrollment not showing in Unit Records
**Cause**: Data not reloaded after submission
**Solution**: Now automatically reloads from database after save

### Issue: No redirect after enrollment
**Cause**: Missing auto-redirect logic
**Solution**: Now redirects automatically after 3 seconds

## Database Schema Reference

### enrollments table:
- id (TEXT PRIMARY KEY)
- full_name (TEXT)
- email (TEXT)
- phone (TEXT)
- status (TEXT) - 'pending', 'approved', 'rejected', 'archived'
- created_at (DATETIME)
- updated_at (DATETIME)
- ... other fields

### Status Flow:
1. User submits → status = 'pending'
2. Admin approves → status = 'approved' (UPDATE, not DELETE)
3. Admin rejects → status = 'rejected' (UPDATE, not DELETE)
4. Record NEVER deleted unless admin explicitly deletes

## Success Criteria

✅ Enrollment form redirects to home page after 3 seconds
✅ Enrollment data saved to SQLite database with status='pending'
✅ Data visible in DB Browser for SQLite immediately
✅ Data appears in Admin Unit Records under "Pending"
✅ After approval, status updates to 'approved' in database
✅ Approved enrollment REMAINS visible in Unit Records
✅ Approved enrollment appears under "Approved" filter
✅ Data persists in database (not deleted)
✅ Database Dashboard shows the enrollment
✅ Console logs show successful save and update operations

## Files Modified

1. `components/EnrollmentForm.tsx` - Auto-redirect after submission
2. `components/AppContent.tsx` - Enhanced handleEnroll with database reload
3. `components/AdminDashboard.tsx` - Better logging for debugging

## Next Steps If Issues Persist

1. Check browser console for error messages
2. Check server console for API errors
3. Verify database file exists at `data/ncc_portal.db`
4. Check database file size (should be > 0 KB)
5. Use DB Browser to manually verify data
6. Check network tab for failed API calls
7. Clear browser cache and localStorage
8. Restart the server
