# Fix: User Not Getting Email

## Problem
Users are not receiving confirmation emails after enrollment.

## Most Likely Cause
The `template_confirmation` template doesn't exist in your EmailJS dashboard yet.

## Solution: Create the Template

### Step 1: Go to EmailJS Dashboard
1. Open: https://dashboard.emailjs.com/
2. Login with your account

### Step 2: Create Template
1. Click "Email Templates" in left sidebar
2. Click "Create New Template" button

### Step 3: Configure Template

**Template Settings:**
- Template ID: `template_confirmation` (MUST be exactly this)
- Template Name: NCC Enrollment Confirmation

**Email Settings:**
- To Email: `{{to_email}}`
- From Name: SD Palghar NCC Unit
- Subject: NCC Enrollment Confirmation - Application Received

**Email Content:**
```
Dear {{cadet_name}},

Thank you for submitting your NCC enrollment application!

Enrollment Details:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Application ID:    {{enrollment_id}}
NCC Year:          {{ncc_year}}
Submission Date:   {{submission_date}}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Your application is now under review by our unit officers. You will receive 
an email notification once your application has been processed.

Please keep this email for your records.

What happens next?
• Our officers will review your documents
• You'll receive an approval/rejection email within 3-5 business days
• If approved, you'll get your regimental number
• Report to the unit office with this email

For any queries, please contact:
SD Palghar NCC Unit
Email: adminncc@gmail.com

Best regards,
SD Palghar NCC Unit

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This is an automated message. Please do not reply to this email.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Step 4: Save Template
1. Click "Save" button
2. Wait for confirmation

### Step 5: Test
1. Open `test-email-debug.html` in your browser
2. Enter your email address
3. Click "Test Send Email"
4. Check your inbox

## Alternative: Use Existing Template Temporarily

If you want to test immediately, you can temporarily use one of your existing templates:

1. Open `.env.local`
2. Change this line:
   ```
   VITE_EMAILJS_TEMPLATE_CONFIRMATION_ID=template_confirmation
   ```
   To use an existing template:
   ```
   VITE_EMAILJS_TEMPLATE_CONFIRMATION_ID=template_m03y8pp
   ```
3. Restart the dev server
4. Test enrollment

⚠️ This will send approval-style emails for confirmations, but at least you can verify emails are working.

## Troubleshooting

### Check Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Submit an enrollment
4. Look for these messages:

**If template doesn't exist:**
```
❌ Failed to send email
Error: Template not found
```

**If credentials are wrong:**
```
❌ Failed to send email
Error: Unauthorized
```

**If it works:**
```
✅ Email sent successfully
```

### Common Issues

1. **Template ID mismatch**
   - Template ID must be EXACTLY: `template_confirmation`
   - Case-sensitive!

2. **Template not active**
   - Check EmailJS dashboard
   - Make sure template is not in draft mode

3. **Service not connected**
   - Go to EmailJS dashboard
   - Check "Email Services"
   - Make sure your email service is connected

4. **Usage limit reached**
   - Free tier: 200 emails/month
   - Check EmailJS dashboard for usage

5. **Wrong email service**
   - Make sure service ID matches: `service_hflkxkb`

## Quick Test

Run this in browser console after opening your app:
```javascript
// Test EmailJS configuration
console.log('Service ID:', import.meta.env.VITE_EMAILJS_SERVICE_ID);
console.log('User ID:', import.meta.env.VITE_EMAILJS_USER_ID);
console.log('Template ID:', import.meta.env.VITE_EMAILJS_TEMPLATE_CONFIRMATION_ID);
```

All three should show values, not `undefined`.

## Need More Help?

1. Open `test-email-debug.html` - detailed error messages
2. Check EmailJS dashboard - verify all settings
3. Check browser console - see exact error
4. Check spam folder - emails might be filtered

---

**Most likely fix: Just create the template in EmailJS dashboard!**
