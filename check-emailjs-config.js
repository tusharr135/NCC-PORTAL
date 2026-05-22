// EmailJS Configuration Checker
// Run this to verify your EmailJS setup

console.log('🔍 Checking EmailJS Configuration...\n');

// Load environment variables
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env.local
const envPath = join(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
  console.log('✅ Loaded .env.local file\n');
} else {
  console.log('❌ .env.local file not found\n');
  process.exit(1);
}

// Check EmailJS configuration
const config = {
  serviceId: process.env.VITE_EMAILJS_SERVICE_ID,
  approvalTemplateId: process.env.VITE_EMAILJS_TEMPLATE_APPROVAL_ID,
  rejectTemplateId: process.env.VITE_EMAILJS_TEMPLATE_REJECT_ID,
  userId: process.env.VITE_EMAILJS_USER_ID
};

console.log('📧 EmailJS Configuration Status:\n');

let allConfigured = true;

// Check Service ID
if (config.serviceId) {
  console.log(`✅ Service ID: ${config.serviceId}`);
} else {
  console.log('❌ Service ID: NOT SET');
  allConfigured = false;
}

// Check Approval Template ID
if (config.approvalTemplateId) {
  console.log(`✅ Approval Template ID: ${config.approvalTemplateId}`);
} else {
  console.log('❌ Approval Template ID: NOT SET');
  allConfigured = false;
}

// Check Reject Template ID
if (config.rejectTemplateId) {
  console.log(`✅ Reject Template ID: ${config.rejectTemplateId}`);
} else {
  console.log('❌ Reject Template ID: NOT SET');
  allConfigured = false;
}

// Check User ID
if (config.userId) {
  console.log(`✅ User ID (Public Key): ${config.userId}`);
} else {
  console.log('❌ User ID (Public Key): NOT SET');
  allConfigured = false;
}

console.log('\n' + '='.repeat(60) + '\n');

if (allConfigured) {
  console.log('✅ All EmailJS configuration variables are set!');
  console.log('\n📝 Next Steps:');
  console.log('1. Verify these IDs match your EmailJS dashboard');
  console.log('2. Ensure your email service is connected in EmailJS');
  console.log('3. Check that templates exist and are active');
  console.log('4. Test sending an email from the admin dashboard');
  console.log('5. Or open test-emailjs.html in your browser');
} else {
  console.log('❌ Some EmailJS configuration variables are missing!');
  console.log('\n📝 To fix:');
  console.log('1. Login to https://dashboard.emailjs.com/');
  console.log('2. Get your Service ID from Email Services');
  console.log('3. Get your Template IDs from Email Templates');
  console.log('4. Get your Public Key from Account → General');
  console.log('5. Update .env.local with these values');
  console.log('6. Restart the server');
}

console.log('\n' + '='.repeat(60) + '\n');

// Check server email configuration (fallback)
console.log('📧 Server Email Configuration (Fallback):\n');

const serverConfig = {
  service: process.env.EMAIL_SERVICE,
  user: process.env.EMAIL_USER,
  password: process.env.EMAIL_PASSWORD,
  fromName: process.env.EMAIL_FROM_NAME
};

if (serverConfig.user && serverConfig.password) {
  console.log(`✅ Email Service: ${serverConfig.service || 'gmail'}`);
  console.log(`✅ Email User: ${serverConfig.user}`);
  console.log(`✅ Email Password: ${'*'.repeat(serverConfig.password.length)}`);
  console.log(`✅ From Name: ${serverConfig.fromName || 'NCC Unit'}`);
  console.log('\n✅ Server email fallback is configured');
} else {
  console.log('⚠️  Server email not configured (optional)');
  console.log('   This is okay if EmailJS is working');
}

console.log('\n' + '='.repeat(60) + '\n');

// Summary
console.log('📊 Summary:\n');
console.log(`EmailJS Status: ${allConfigured ? '✅ Ready' : '❌ Needs Configuration'}`);
console.log(`Server Email: ${serverConfig.user && serverConfig.password ? '✅ Configured' : '⚠️  Not Configured'}`);

if (allConfigured) {
  console.log('\n🎉 Your email system is ready to use!');
} else {
  console.log('\n⚠️  Please configure EmailJS to enable email notifications');
}

console.log('\n');
