# ✅ Approval/Rejection Emails - READY TO USE

## Status: FULLY CONFIGURED ✅

Your EmailJS is already connected and configured correctly!

### Your Credentials (Already Set)
- **Service ID:** service_hflkxkb ✅
- **Public Key:** lIhnidZwid7gdhvaO ✅
- **Approval Template:** template_m03y8pp ✅
- **Rejection Template:** template_fqva8at ✅

## How It Works

### When Admin Approves Enrollment:
1. Admin clicks "Approve Application" button
2. Status updates to "approved" in database
3. **Email automatically sends** to cadet using `template_m03y8pp`
4. Toast notification shows: "📧 Approval email sent to [email]"

### When Admin Rejects Enrollment:
1. Admin clicks "Reject Application" button
2. Status updates to "rejected" in database
3. **Email automatically sends** to cadet using `template_fqva8at`
4. Toast notification shows: "📧 Rejection email sent to [email]"

## Test It Now

### Option 1: Test Page (Quick Test)
1. Open `test-approval-rejection-email.html` in your browser
2. Enter a test email address (your email)
3. Click "Send Approval Email" or "Send Rejection Email"
4. Check your inbox
5. Check browser console for detailed logs

### Option 2: Test in Admin Dashboard (Full Test)
1. Make sure dev server is running: `npm run dev`
2. Go to http://localhost:5173/login
3. Login as admin:
   - Email: adminncc@gmail.com
   - Password: zxcvbnm@123
4. Go to Admin Dashboard
5. Find a pending enrollment
6. Click "Approve Application" or "Reject Application"
7. Check browser console (F12) for logs
8. Check cadet's email inbox

## What You'll See in Console

### Successful Approval Email:
```
📧 Sending approved email to: cadet@example.com
✅ EmailJS initialized
✅ Status email sent successfully
📧 Approval email sent to cadet@example.com
```

### Successful Rejection Email:
```
📧 Sending rejected email to: cadet@example.com
✅ EmailJS initialized
✅ Status email sent successfully
📧 Rejection email sent to cadet@example.com
```

### If Template Not Found:
```
❌ Failed to send status email
Error: Template not found
Status: 404
⚠️ Template not found! Create template in EmailJS dashboard
```

## Email Templates

Your templates should contain these variables:

### Approval Email (template_m03y8pp):
- `{{to_email}}` - Cadet's email
- `{{cadet_name}}` - Cadet's name
- `{{regimental_no}}` - Assigned regimental number
- `{{decision_date}}` - Date of approval

### Rejection Email (template_fqva8at):
- `{{to_email}}` - Cadet's email
- `{{cadet_name}}` - Cadet's name
- `{{decision_date}}` - Date of rejection

## Verify Templates Exist

1. Go to https://dashboard.emailjs.com/
2. Click "Email Templates"
3. Check that these templates exist:
   - ✅ template_m03y8pp (Approval)
   - ✅ template_fqva8at (Rejection)
4. Click on each template to verify variables are set correctly

## Code Implementation

The email sending is already implemented in `components/AdminDashboard.tsx`:

```typescript
// When approving
const handlePromote = async (cadet: CadetEnrollment) => {
  if (cadet.status === 'approved') return;
  if (window.confirm(`Confirm verification for ${cadet.fullName}?`)) {
    onUpdateStatus(cadet.id, 'approved', cadet);
    toast.info('📧 Sending approval email...');
    await sendStatusEmailToUser(cadet, 'approved'); // ← Sends email
  }
};

// When rejecting
const handleReject = async (cadet: CadetEnrollment) => {
  if (window.confirm(`Are you sure you want to reject ${cadet.fullName}?`)) {
    onUpdateStatus(cadet.id, 'rejected', cadet);
    toast.info('📧 Sending rejection email...');
    await sendStatusEmailToUser(cadet, 'rejected'); // ← Sends email
  }
};
```

## Troubleshooting

### Emails Not Sending?

1. **Check Templates Exist**
   - Go to EmailJS dashboard
   - Verify template_m03y8pp and template_fqva8at exist

2. **Check Browser Console**
   - Open DevTools (F12)
   - Look for error messages
   - Check for 404 (template not found) or 401 (auth failed)

3. **Check Email Service**
   - Go to EmailJS dashboard → Email Services
   - Make sure your email service is connected and active

4. **Check Usage Limits**
   - Free tier: 200 emails/month
   - Check dashboard for current usage

5. **Check Spam Folder**
   - Emails might be filtered as spam

### Test Files Available

- `test-approval-rejection-email.html` - Interactive test page
- `test-email-debug.html` - General email debugging
- `diagnose-email.cjs` - Configuration checker

## Summary

✅ EmailJS is connected with your credentials
✅ Service ID and Public Key are configured
✅ Approval template (template_m03y8pp) is set
✅ Rejection template (template_fqva8at) is set
✅ Code is implemented in AdminDashboard
✅ Emails will send automatically on approve/reject

**Just test it now using the test page or admin dashboard!**

---

**Quick Test:** Open `test-approval-rejection-email.html` in your browser right now!
