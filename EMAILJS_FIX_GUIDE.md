# EmailJS Fix Guide - NCC Portal

## Problem Fixed ✅

The EmailJS integration has been improved with proper initialization, better error handling, and comprehensive logging.

## Changes Made

### 1. Added EmailJS Initialization
**File**: `components/AdminDashboard.tsx`

Added automatic initialization when the component mounts:

```typescript
React.useEffect(() => {
  const userId = import.meta.env.VITE_EMAILJS_USER_ID;
  if (userId) {
    try {
      emailjs.init(userId);
      console.log('✅ EmailJS initialized with user ID:', userId);
    } catch (error) {
      console.error('❌ Failed to initialize EmailJS:', error);
    }
  } else {
    console.warn('⚠️ EmailJS user ID not found in environment variables');
  }
}, []);
```

### 2. Enhanced Error Handling
Improved the `sendStatusEmail` function with:
- Detailed logging of configuration status
- Better error messages
- Explicit email parameters
- Graceful fallback to server endpoint

### 3. Simplified Email Sending
Removed complex PDF attachment logic from client-side (EmailJS has limitations with large attachments). The server endpoint handles PDF attachments instead.

## EmailJS Configuration

### Environment Variables (.env.local)
```env
VITE_EMAILJS_SERVICE_ID=service_hflkxkb
VITE_EMAILJS_TEMPLATE_APPROVAL_ID=template_m03y8pp
VITE_EMAILJS_TEMPLATE_REJECT_ID=template_fqva8at
VITE_EMAILJS_USER_ID=lIhnidZwid7gdhvaO
```

### EmailJS Template Requirements

Your EmailJS templates should include these variables:

**Approval Template** (`template_m03y8pp`):
- `{{cadet_name}}` - Name of the cadet
- `{{cadet_email}}` - Email address
- `{{status}}` - Status (approved/rejected)
- `{{to_email}}` - Recipient email
- `{{from_name}}` - Sender name

**Rejection Template** (`template_fqva8at`):
- Same variables as approval template

## How It Works

### Email Flow

```
1. Admin clicks "Approve" or "Reject"
   ↓
2. Status updated in database
   ↓
3. sendStatusEmail() called
   ↓
4. Check if EmailJS is configured
   ↓
5a. If YES: Send via EmailJS (client-side)
   ↓
5b. If NO or FAILS: Send via server endpoint (with PDF)
   ↓
6. Show success/error toast notification
```

### Logging

The system now logs detailed information:

```javascript
// Configuration check
📧 Email configuration: {
  service: '✅ Set',
  template: '✅ Set',
  user: '✅ Set',
  status: 'approved'
}

// Sending attempt
📤 Attempting to send email via EmailJS...

// Parameters
📧 Email parameters: {
  cadet_name: 'John Doe',
  cadet_email: 'john@example.com',
  status: 'approved'
}

// Success
✅ EmailJS send successful: { status: 200, text: 'OK' }

// Or error
❌ EmailJS send error: { message: 'Invalid template', status: 400 }
⚠️ Falling back to server email endpoint...
```

## Testing EmailJS

### Method 1: Web Interface Test

1. Open http://localhost:3000/admin
2. Login with admin credentials
3. Select a pending enrollment
4. Click "Approve Registration"
5. Check browser console (F12) for logs
6. Check if email was sent

### Method 2: HTML Test Page

Open `test-emailjs.html` in your browser:

```bash
# Start the server first
npm run dev

# Then open in browser
start test-emailjs.html  # Windows
open test-emailjs.html   # Mac
xdg-open test-emailjs.html  # Linux
```

This page allows you to:
- View your EmailJS configuration
- Test approval emails
- Test rejection emails
- See detailed error messages

### Method 3: Console Test

Open browser console on any page and run:

```javascript
// Initialize EmailJS
emailjs.init('lIhnidZwid7gdhvaO');

// Test send
emailjs.send(
  'service_hflkxkb',
  'template_m03y8pp',
  {
    cadet_name: 'Test Cadet',
    cadet_email: 'test@example.com',
    status: 'approved',
    to_email: 'test@example.com',
    from_name: 'SD Palghar NCC Unit'
  }
).then(
  (response) => console.log('✅ Success:', response),
  (error) => console.error('❌ Error:', error)
);
```

## Common Issues & Solutions

### Issue 1: "EmailJS is not defined"
**Cause**: Package not imported or initialized
**Solution**: 
- Ensure `@emailjs/browser` is installed: `npm install @emailjs/browser`
- Check import statement: `import emailjs from '@emailjs/browser';`
- Verify initialization runs on component mount

### Issue 2: "Invalid template ID"
**Cause**: Template doesn't exist in EmailJS dashboard
**Solution**:
1. Login to https://dashboard.emailjs.com/
2. Go to Email Templates
3. Verify template IDs match .env.local
4. Check template is active

### Issue 3: "Invalid user ID"
**Cause**: User ID (Public Key) is incorrect
**Solution**:
1. Login to EmailJS dashboard
2. Go to Account → General
3. Copy your Public Key
4. Update `VITE_EMAILJS_USER_ID` in .env.local
5. Restart server

### Issue 4: "Service not found"
**Cause**: Email service not configured
**Solution**:
1. Login to EmailJS dashboard
2. Go to Email Services
3. Add a service (Gmail, Outlook, etc.)
4. Copy Service ID
5. Update `VITE_EMAILJS_SERVICE_ID` in .env.local

### Issue 5: "Template variables not replaced"
**Cause**: Variable names don't match
**Solution**:
- Use exact variable names: `{{cadet_name}}`, `{{cadet_email}}`, `{{status}}`
- Check template in EmailJS dashboard
- Ensure no typos in variable names

### Issue 6: "Email not received"
**Possible causes**:
1. Check spam/junk folder
2. Verify email address is correct
3. Check EmailJS dashboard for send logs
4. Verify email service is connected
5. Check monthly quota (free tier: 200 emails/month)

## Fallback System

If EmailJS fails, the system automatically falls back to the server endpoint:

```typescript
// Server endpoint: /api/send-enrollment-status
// Uses nodemailer with PDF attachment
// Configured in server.ts
```

### Server Email Configuration

To enable server fallback, configure in `.env.local`:

```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM_NAME=SD Palghar NCC Unit
```

**Note**: For Gmail, you need an App Password:
1. Go to Google Account settings
2. Security → 2-Step Verification
3. App passwords
4. Generate password for "Mail"
5. Use that password in EMAIL_PASSWORD

## Verification Checklist

✅ EmailJS package installed (`@emailjs/browser`)
✅ Environment variables set in `.env.local`
✅ EmailJS initialized on component mount
✅ Service ID configured in EmailJS dashboard
✅ Templates created with correct variable names
✅ User ID (Public Key) is correct
✅ Email service connected (Gmail, Outlook, etc.)
✅ Browser console shows initialization log
✅ Test email sends successfully

## Monitoring

### Browser Console Logs

When sending an email, you should see:

```
✅ EmailJS initialized with user ID: lIhnidZwid7gdhvaO
📧 Email configuration: { service: '✅ Set', template: '✅ Set', user: '✅ Set' }
📤 Attempting to send email via EmailJS...
📧 Email parameters: { cadet_name: 'John Doe', ... }
✅ EmailJS send successful: { status: 200, text: 'OK' }
```

### EmailJS Dashboard

Check your EmailJS dashboard for:
- Send history
- Error logs
- Quota usage
- Service status

## Support Resources

- EmailJS Documentation: https://www.emailjs.com/docs/
- EmailJS Dashboard: https://dashboard.emailjs.com/
- EmailJS Support: https://www.emailjs.com/support/

## Summary

The EmailJS integration is now:
- ✅ Properly initialized
- ✅ Has comprehensive error handling
- ✅ Includes detailed logging
- ✅ Falls back to server email if needed
- ✅ Provides clear user feedback

---

**Status**: ✅ FIXED AND IMPROVED
**Date**: March 13, 2026
**Test Page**: test-emailjs.html
