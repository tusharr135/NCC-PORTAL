# Quick Test Guide - Enrollment System

## ✅ Issue Fixed: Enrollment Submission Now Working

The enrollment submission issue has been resolved. The problem was the Express body size limit being too small for base64-encoded documents.

## How to Test the Fix

### Step 1: Ensure Server is Running
```bash
npm run dev
```
Server should be running at: http://localhost:3000

### Step 2: Test via Web Interface

1. **Open the application**: http://localhost:3000
2. **Login/Register**: Click "Login" and create an account or login
3. **Navigate to Enrollment**: Click "Enroll Now" or go to http://localhost:3000/enroll
4. **Fill the form**:
   - Full Name: Test Cadet
   - Email: test@example.com
   - Phone: 9876543210
   - Aadhaar: 123456789012
   - Date of Birth: Select any date
   - Blood Group: O+
   - Address: Test Address
   - NCC Year: 1st Year
5. **Upload Documents**: Upload all required documents (or use small test images)
6. **Submit**: Click "Submit Registration"
7. **Expected Result**: ✅ "Enrollment submitted successfully!"

### Step 3: Verify in Admin Dashboard

1. **Navigate to Admin**: http://localhost:3000/admin
2. **Check Applications**: You should see the newly submitted enrollment
3. **Verify Details**: All information should be correctly saved

### Step 4: Test via API (Optional)

Run the test script:
```bash
node test-enrollment-api.js
```

Expected output:
```
✅ Test completed successfully!
```

## What Was Fixed

### Before (❌ Not Working)
- Error: "PayloadTooLargeError: request entity too large"
- Enrollment failed to save to database
- Fallback message: "Saved locally as backup"

### After (✅ Working)
- Body size limit increased to 50MB
- Enrollments save successfully to SQLite database
- Success message displayed
- Data appears in admin dashboard

## Technical Details

### Server Configuration
```typescript
// Increased from default 100kb to 50mb
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
```

### Database
- Type: SQLite
- Location: `data/ncc_portal.db`
- Status: ✅ Connected and operational

### API Endpoint
- URL: `POST /api/enrollments`
- Status: ✅ Working
- Max Payload: 50MB

## Troubleshooting

### If enrollment still fails:

1. **Check server logs**: Look for error messages in the terminal
2. **Check browser console**: Press F12 and look for errors
3. **Verify file sizes**: Each document should be under 3MB
4. **Check database**: Run `node test-enrollment-api.js` to test API directly

### Common Issues:

**Issue**: "Failed to fetch"
- **Solution**: Ensure server is running on port 3000

**Issue**: "File too large"
- **Solution**: Reduce image file sizes before upload (max 3MB per file)

**Issue**: "Validation error"
- **Solution**: Ensure all required fields are filled correctly

## Success Indicators

✅ No error messages in browser console
✅ Success toast notification appears
✅ Redirected to success page
✅ Enrollment appears in admin dashboard
✅ Database file updated (check `data/ncc_portal.db`)

## Need Help?

Check these files for more information:
- `ENROLLMENT_FIX_SUMMARY.md` - Detailed fix explanation
- `server.ts` - Backend API implementation
- `components/AppContent.tsx` - Frontend submission logic
- `lib/sqlite.ts` - Database operations

---

**Status**: ✅ READY FOR TESTING
**Last Updated**: March 13, 2026
