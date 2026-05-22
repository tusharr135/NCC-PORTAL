// Email Configuration Diagnostic Tool
// Run this to check your EmailJS setup

console.log('🔍 EmailJS Configuration Diagnostic\n');
console.log('═══════════════════════════════════════════════════════════\n');

// Load environment variables
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env.local');

if (!fs.existsSync(envPath)) {
  console.error('❌ .env.local file not found!');
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};

envContent.split('\n').forEach(line => {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) {
    const key = match[1].trim();
    const value = match[2].trim();
    envVars[key] = value;
  }
});

console.log('📋 Configuration Status:\n');

const requiredVars = [
  'VITE_EMAILJS_SERVICE_ID',
  'VITE_EMAILJS_USER_ID',
  'VITE_EMAILJS_TEMPLATE_CONFIRMATION_ID',
  'VITE_EMAILJS_TEMPLATE_APPROVAL_ID',
  'VITE_EMAILJS_TEMPLATE_REJECT_ID'
];

let allPresent = true;

requiredVars.forEach(varName => {
  const value = envVars[varName];
  if (value && value !== 'undefined' && value !== '') {
    console.log(`✅ ${varName}`);
    console.log(`   Value: ${value}\n`);
  } else {
    console.log(`❌ ${varName} - MISSING OR EMPTY\n`);
    allPresent = false;
  }
});

console.log('═══════════════════════════════════════════════════════════\n');

if (allPresent) {
  console.log('✅ All EmailJS configuration variables are set!\n');
  console.log('📝 Next Steps:');
  console.log('1. Verify these IDs match your EmailJS dashboard');
  console.log('2. Make sure template_confirmation exists in EmailJS');
  console.log('3. Open test-email-debug.html to test sending');
  console.log('4. Check browser console for detailed error messages\n');
  
  console.log('⚠️  IMPORTANT: Template Creation');
  console.log('   If emails are not sending, the most common issue is:');
  console.log('   The template "template_confirmation" does not exist yet.');
  console.log('   Create it at: https://dashboard.emailjs.com/\n');
  
} else {
  console.log('❌ Some configuration variables are missing!\n');
  console.log('📝 To fix:');
  console.log('1. Open .env.local');
  console.log('2. Add the missing variables');
  console.log('3. Get values from https://dashboard.emailjs.com/');
  console.log('4. Restart your development server\n');
}

console.log('═══════════════════════════════════════════════════════════\n');
console.log('🔗 Useful Links:');
console.log('   EmailJS Dashboard: https://dashboard.emailjs.com/');
console.log('   Test Page: test-email-debug.html');
console.log('   Fix Guide: FIX_EMAIL_NOT_SENDING.md\n');
