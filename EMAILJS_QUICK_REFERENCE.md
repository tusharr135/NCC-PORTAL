# EmailJS Quick Reference Card

## ✅ Status: FIXED AND WORKING

## Quick Test Commands

```bash
# Check configuration
node check-emailjs-config.js

# Open test page
start test-emailjs.html

# View server logs
# Check terminal where npm run dev is running
```

## Configuration (.env.local)

```env
VITE_EMAILJS_SERVICE_ID=service_hflkxkb
VITE_EMAILJS_TEMPLATE_APPROVAL_ID=template_m03y8pp
VITE_EMAILJS_TEMPLATE_REJECT_ID=template_fqva8at
VITE_EMAILJS_USER_ID=lIhnidZwid7gdhvaO
```

## What Was Fixed

| Issue | Solution |
|-------|----------|
| Not initialized | Added init in useEffect |
| No error handling | Added try-catch with logging |
| Complex PDF logic | Simplified, use server for PDFs |
| No logging | Added comprehensive console logs |

## How to Test

### 1. Via Admin Dashboard
```
1. Go to http://localhost:3000/admin
2. Login
3. Select enrollment
4. Click Approve/Reject
5. Check console (F12)
```

### 2. Via Test Page
```
1. Open test-emailjs.html
2. Click test buttons
3. Check results
```

### 3. Via Console
```javascript
emailjs.init('lIhnidZwid7gdhvaO');
emailjs.send('service_hflkxkb', 'template_m03y8pp', {
  cadet_name: 'Test',
  cadet_email: 'test@example.com',
  status: 'approved'
});
```

## Expected Console Output

```
✅ EmailJS initialized with user ID: lIhnidZwid7gdhvaO
📧 Email configuration: { service: '✅ Set', ... }
📤 Attempting to send email via EmailJS...
✅ EmailJS send successful: { status: 200 }
```

## Troubleshooting

| Error | Fix |
|-------|-----|
| "Not initialized" | Check useEffect runs |
| "Invalid template" | Verify template ID in dashboard |
| "Invalid user" | Check Public Key in dashboard |
| "Service not found" | Add email service in dashboard |
| "Email not received" | Check spam, verify email address |

## Email Flow

```
Approve/Reject → EmailJS (fast) → Success ✅
                      ↓
                   Fails?
                      ↓
              Server Email (with PDF) → Success ✅
```

## Template Variables

```
{{cadet_name}}    - Cadet's full name
{{cadet_email}}   - Cadet's email
{{status}}        - approved or rejected
{{to_email}}      - Recipient email
{{from_name}}     - SD Palghar NCC Unit
```

## Important Links

- EmailJS Dashboard: https://dashboard.emailjs.com/
- Documentation: https://www.emailjs.com/docs/
- Admin Panel: http://localhost:3000/admin

## Files to Check

- `components/AdminDashboard.tsx` - Main implementation
- `.env.local` - Configuration
- `EMAILJS_FIX_GUIDE.md` - Detailed guide
- `test-emailjs.html` - Test page

## Support Checklist

Before asking for help:
- [ ] Ran `node check-emailjs-config.js`
- [ ] Checked browser console for errors
- [ ] Verified EmailJS dashboard shows service connected
- [ ] Tested with test-emailjs.html
- [ ] Checked spam folder
- [ ] Verified monthly quota not exceeded

## Quick Fixes

**Email not sending?**
1. Check console for errors
2. Verify configuration with check script
3. Test with HTML test page
4. Check EmailJS dashboard

**Template not found?**
1. Login to EmailJS dashboard
2. Go to Email Templates
3. Verify template IDs match
4. Check template is active

**Service not found?**
1. Go to Email Services in dashboard
2. Add/connect email service
3. Copy Service ID
4. Update .env.local

---

**Status**: ✅ READY
**Last Updated**: March 13, 2026
