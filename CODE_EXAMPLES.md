# 💻 Code Examples - Enrollment System

## 1. React Frontend Code

### Enrollment Form Component (EnrollmentForm.tsx)

#### Form Submission Handler (FIXED)

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // Validate form first
  if (!validateForm()) return;

  // Set loading state
  setIsSubmitting(true);
  setErrors([]);

  try {
    // Create enrollment object
    const newEnrollment: CadetEnrollment = {
      ...formData,
      id: Math.random().toString(36).substring(2, 11),
      enrollmentDate: new Date().toISOString(),
      status: 'pending',
      documents: {
        photo: files.photo || '',
        aadhaarCard: files.aadhaarCard || '',
        passbook: files.passbook || '',
        collegeIdCard: files.collegeIdCard || '',
        certificate10th: files.certificate10th || '',
        certificate12th: files.certificate12th || '',
      }
    };
    
    // WAIT for API call to complete
    await onSubmit(newEnrollment);
    
    // Only show success AFTER database confirms save
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
  } catch (error: any) {
    // Show error if save fails
    console.error('Enrollment submission error:', error);
    setErrors(['Failed to submit enrollment. Please try again.']);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
  } finally {
    // Always hide loading state
    setIsSubmitting(false);
  }
};
```

#### Submit Button with Loading State

```tsx
<button 
  type="submit" 
  disabled={isSubmitting}
  className="bg-ncc-red text-white py-6 rounded-2xl disabled:opacity-50"
>
  {isSubmitting ? (
    <>
      {/* Loading Spinner */}
      <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-white"></div>
      <span>Submitting...</span>
    </>
  ) : (
    <>
      <Save size={28} />
      <span>Submit Registration</span>
    </>
  )}
</button>
```

---

## 2. API Handler (AppContent.tsx)

### Enrollment Submission Handler

```typescript
const handleEnroll = async (data: CadetEnrollment): Promise<void> => {
  try {
    console.log('📝 Submitting enrollment:', data.fullName);
    
    // Save to SQLite database via API
    const response = await fetch('/api/enrollments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: data.id,
        user_id: null,
        full_name: data.fullName,
        email: data.email,
        phone: data.phone,
        aadhaar_number: data.aadhaarNumber,
        college_id: data.collegeId || '',
        dob: data.dob,
        gender: data.gender,
        blood_group: data.bloodGroup,
        address: data.address,
        ncc_year: data.nccYear,
        regimental_no: data.regimentalNo || '',
        documents: JSON.stringify(data.documents || {}),
        status: data.status || 'pending'
      })
    });
    
    // Check if request was successful
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to save enrollment to database');
    }
    
    console.log('✅ Enrollment saved to SQLite database');
    
    // Force checkpoint to ensure data is written to disk
    await fetch('/api/checkpoint', { method: 'POST' });
    console.log('✅ Database checkpoint completed');
    
    // Update local state after successful database save
    const updated = [data, ...enrollments];
    setEnrollments(updated);
    localStorage.setItem('ncc_enrollments', JSON.stringify(updated));
    
    toast.success('✅ Enrollment submitted successfully!');
    
  } catch (error: any) {
    console.error("❌ Error during enrollment:", error);
    
    // Save to localStorage as fallback
    const updated = [data, ...enrollments];
    setEnrollments(updated);
    localStorage.setItem('ncc_enrollments', JSON.stringify(updated));
    
    toast.error(`❌ Database error: ${error.message}. Saved locally as backup.`);
    
    // Re-throw error so form can handle it
    throw error;
  }
};
```

---

## 3. Express Backend (server.ts)

### POST Enrollment Endpoint

```typescript
app.post("/api/enrollments", (req, res) => {
  try {
    const enrollment = req.body;
    
    // Insert into SQLite database
    enrollmentOperations.create(enrollment);
    
    console.log('Enrollment created:', enrollment.id);
    
    res.json({ 
      success: true, 
      message: "Enrollment created" 
    });
    
  } catch (error: any) {
    console.error("Error creating enrollment:", error);
    
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});
```

### GET Enrollments Endpoint

```typescript
app.get("/api/enrollments", (req, res) => {
  try {
    // Fetch all enrollments from database
    const enrollments = enrollmentOperations.getAll();
    
    res.json({ 
      success: true, 
      data: enrollments 
    });
    
  } catch (error: any) {
    console.error("Error fetching enrollments:", error);
    
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});
```

### Database Checkpoint Endpoint

```typescript
app.post("/api/checkpoint", (req, res) => {
  try {
    // Force write WAL to main database file
    checkpointDatabase();
    
    res.json({ 
      success: true, 
      message: "Database checkpoint completed" 
    });
    
  } catch (error: any) {
    console.error("Error during checkpoint:", error);
    
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});
```

---

## 4. SQLite Operations (lib/sqlite.ts)

### Database Initialization

```typescript
export function getDatabase(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    
    // Enable WAL mode for better concurrency
    db.pragma('journal_mode = WAL');
    db.pragma('synchronous = NORMAL');
    
    initializeTables();
  }
  return db;
}
```

### Create Enrollment

```typescript
export const enrollmentOperations = {
  create: (enrollment: {
    id: string;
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
    documents?: string;
    status?: string;
  }) => {
    const db = getDatabase();
    
    // Prepare SQL statement
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO enrollments (
        id, user_id, full_name, email, phone, aadhaar_number, 
        college_id, dob, gender, blood_group, address, 
        ncc_year, regimental_no, documents, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    // Execute insert
    const result = stmt.run(
      enrollment.id,
      null, // user_id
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
      null, // regimental_no
      enrollment.documents || '{}',
      enrollment.status || 'pending'
    );
    
    // Force checkpoint to write WAL to main database file
    db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').run();
    
    return result;
  }
};
```

### Get All Enrollments

```typescript
export const enrollmentOperations = {
  getAll: () => {
    const db = getDatabase();
    
    const stmt = db.prepare(`
      SELECT * FROM enrollments 
      ORDER BY created_at DESC
    `);
    
    return stmt.all();
  }
};
```

### Update Status

```typescript
export const enrollmentOperations = {
  updateStatus: (id: string, status: string) => {
    const db = getDatabase();
    
    const stmt = db.prepare(`
      UPDATE enrollments 
      SET status = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    
    const result = stmt.run(status, id);
    
    // Force checkpoint
    db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').run();
    
    return result;
  }
};
```

---

## 5. Testing Code

### Automated Test Script (test-enrollment-complete.js)

```javascript
async function testEnrollmentFlow() {
  console.log('🧪 Testing Complete Enrollment Flow\n');

  // Test 1: Check server health
  console.log('1️⃣ Testing Server Health...');
  const healthResponse = await fetch('http://localhost:3000/api/health');
  const healthData = await healthResponse.json();
  console.log('✅ Server is running:', healthData);

  // Test 2: Submit a new enrollment
  console.log('\n2️⃣ Submitting New Enrollment...');
  const testEnrollment = {
    id: 'test_' + Date.now(),
    full_name: 'Test Cadet',
    email: `test${Date.now()}@example.com`,
    phone: '9876543210',
    aadhaar_number: '123456789012',
    dob: '2005-01-15',
    gender: 'male',
    blood_group: 'O+',
    address: '123 Test Street',
    ncc_year: '1st Year',
    documents: JSON.stringify({}),
    status: 'pending'
  };

  const submitResponse = await fetch('http://localhost:3000/api/enrollments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testEnrollment)
  });

  const submitResult = await submitResponse.json();
  console.log('✅ Enrollment submitted:', submitResult);

  // Test 3: Force database checkpoint
  console.log('\n3️⃣ Forcing Database Checkpoint...');
  await fetch('http://localhost:3000/api/checkpoint', { method: 'POST' });
  console.log('✅ Database checkpoint completed');

  // Test 4: Verify enrollment was saved
  console.log('\n4️⃣ Verifying Enrollment in Database...');
  const verifyResponse = await fetch('http://localhost:3000/api/enrollments');
  const verifyResult = await verifyResponse.json();
  
  const testRecord = verifyResult.data.find(e => e.id === testEnrollment.id);
  if (testRecord) {
    console.log('✅ Test enrollment found in database');
  } else {
    console.error('❌ Test enrollment NOT found in database!');
  }
}

testEnrollmentFlow().catch(console.error);
```

---

## 6. SQL Queries

### Insert Enrollment

```sql
INSERT INTO enrollments (
  id, 
  user_id, 
  full_name, 
  email, 
  phone, 
  aadhaar_number, 
  college_id, 
  dob, 
  gender, 
  blood_group, 
  address, 
  ncc_year, 
  regimental_no, 
  documents, 
  status
) VALUES (
  'abc123',
  NULL,
  'John Doe',
  'john@example.com',
  '9876543210',
  '123456789012',
  'CS2024001',
  '2005-01-15',
  'male',
  'O+',
  '123 Main Street, City',
  '1st Year',
  NULL,
  '{"photo":"...","aadhaarCard":"..."}',
  'pending'
);
```

### Select All Enrollments

```sql
SELECT * FROM enrollments 
ORDER BY created_at DESC;
```

### Update Status

```sql
UPDATE enrollments 
SET status = 'approved', 
    updated_at = CURRENT_TIMESTAMP 
WHERE id = 'abc123';
```

### Force Checkpoint

```sql
PRAGMA wal_checkpoint(TRUNCATE);
```

### Count by Status

```sql
SELECT status, COUNT(*) as count 
FROM enrollments 
GROUP BY status;
```

---

## 7. cURL Commands for Testing

### Submit Enrollment

```bash
curl -X POST http://localhost:3000/api/enrollments \
  -H "Content-Type: application/json" \
  -d '{
    "id": "test123",
    "full_name": "Test Student",
    "email": "test@example.com",
    "phone": "9876543210",
    "aadhaar_number": "123456789012",
    "dob": "2005-01-15",
    "gender": "male",
    "blood_group": "O+",
    "address": "Test Address",
    "ncc_year": "1st Year",
    "documents": "{}",
    "status": "pending"
  }'
```

### Get All Enrollments

```bash
curl http://localhost:3000/api/enrollments
```

### Update Status

```bash
curl -X PATCH http://localhost:3000/api/enrollments/test123/status \
  -H "Content-Type: application/json" \
  -d '{"status": "approved"}'
```

### Force Checkpoint

```bash
curl -X POST http://localhost:3000/api/checkpoint
```

### Check Server Health

```bash
curl http://localhost:3000/api/health
```

---

## 8. Error Handling Examples

### Frontend Error Display

```tsx
{errors.length > 0 && (
  <div className="bg-red-50 border-2 border-red-200 p-6 rounded-3xl">
    {errors.map((err, i) => (
      <p key={i} className="text-red-600 font-bold flex items-center gap-2">
        <ShieldAlert size={16} /> {err}
      </p>
    ))}
  </div>
)}
```

### Backend Error Response

```typescript
try {
  enrollmentOperations.create(enrollment);
  res.json({ success: true });
} catch (error: any) {
  console.error('Database error:', error);
  res.status(500).json({ 
    success: false, 
    error: error.message 
  });
}
```

### Frontend Error Handling

```typescript
try {
  await onSubmit(newEnrollment);
  setIsSubmitted(true);
} catch (error: any) {
  setErrors(['Failed to submit enrollment. Please try again.']);
  console.error('Submission error:', error);
}
```

---

## 9. Validation Examples

### Form Validation

```typescript
const validateForm = () => {
  const newErrors: string[] = [];
  
  if (formData.fullName.length === 0) {
    newErrors.push("Name is required.");
  }
  
  if (formData.aadhaarNumber.length !== 12) {
    newErrors.push("Aadhaar Number must be exactly 12 digits.");
  }
  
  if (formData.phone.length !== 10) {
    newErrors.push("Phone Number must be exactly 10 digits.");
  }
  
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(formData.email)) {
    newErrors.push("Please enter a valid email address.");
  }

  const requiredFiles = ['aadhaarCard', 'passbook', 'collegeIdCard', 
                         'certificate10th', 'certificate12th'];
  const missingFiles = requiredFiles.filter(f => !files[f]);
  
  if (missingFiles.length > 0) {
    newErrors.push('All documents are mandatory.');
  }

  if (newErrors.length > 0) {
    setErrors(newErrors);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return false;
  }
  
  return true;
};
```

---

These code examples show exactly how the enrollment system works at each layer, from frontend form to database storage.
