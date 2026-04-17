import nodemailer from 'nodemailer';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function testGmail() {
  console.log('🔧 Gmail SMTP Configuration Helper\n');
  console.log('This will help you setup Gmail SMTP for Email OTP\n');
  
  console.log('📋 Prerequisites:');
  console.log('1. You need a Gmail account');
  console.log('2. Enable 2-Factor Authentication on Gmail');
  console.log('3. Generate an App Password at: https://myaccount.google.com/apppasswords\n');
  
  const email = await question('Enter your Gmail address: ');
  const appPassword = await question('Enter your Gmail App Password (16 characters): ');
  const testEmail = await question('Send test email to (press Enter for same email): ') || email;
  
  console.log('\n🔌 Testing Gmail SMTP connection...\n');
  
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: email,
      pass: appPassword
    }
  });
  
  try {
    // Test connection
    console.log('1️⃣ Verifying SMTP connection...');
    await transporter.verify();
    console.log('   ✅ Connection successful!\n');
    
    // Send test email
    console.log('2️⃣ Sending test email...');
    const info = await transporter.sendMail({
      from: `EdTech Security <${email}>`,
      to: testEmail,
      subject: 'Test Email - EdTech MFA Setup',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0f62fe;">✅ Gmail SMTP Test Successful!</h2>
          <p>Your Gmail SMTP configuration is working correctly.</p>
          <div style="background: #f4f4f4; padding: 20px; margin: 20px 0; border-left: 4px solid #0f62fe;">
            <p style="margin: 0;"><strong>Configuration:</strong></p>
            <p style="margin: 5px 0;">Host: smtp.gmail.com</p>
            <p style="margin: 5px 0;">Port: 587</p>
            <p style="margin: 5px 0;">Email: ${email}</p>
          </div>
          <p>You can now use this configuration for Email OTP in your EdTech application!</p>
          <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">This is an automated test email from EdTech Identity Security Framework</p>
        </div>
      `
    });
    
    console.log('   ✅ Email sent successfully!');
    console.log(`   📧 Message ID: ${info.messageId}\n`);
    
    console.log('🎉 SUCCESS! Gmail SMTP is working!\n');
    console.log('📝 Update your .env file with:\n');
    console.log('SMTP_HOST=smtp.gmail.com');
    console.log('SMTP_PORT=587');
    console.log('SMTP_SECURE=false');
    console.log(`SMTP_USER=${email}`);
    console.log(`SMTP_PASS=${appPassword}`);
    console.log(`EMAIL_FROM=EdTech Security <${email}>\n`);
    
    console.log('🚀 Next steps:');
    console.log('1. Update your .env file with the configuration above');
    console.log('2. Restart your server: npm run dev');
    console.log('3. Try Email OTP in MFA Setup');
    console.log('4. Check your Gmail inbox for verification codes\n');
    
  } catch (error) {
    console.log('   ❌ Failed!\n');
    console.error('Error:', error.message);
    console.log('\n🔧 Troubleshooting:');
    
    if (error.message.includes('Invalid login')) {
      console.log('❌ Invalid credentials. Please check:');
      console.log('   1. Email address is correct');
      console.log('   2. You\'re using an App Password (not your regular Gmail password)');
      console.log('   3. 2FA is enabled on your Gmail account');
      console.log('   4. Generate new App Password at: https://myaccount.google.com/apppasswords');
    } else if (error.message.includes('ETIMEDOUT')) {
      console.log('❌ Connection timeout. Please check:');
      console.log('   1. Your internet connection');
      console.log('   2. Firewall settings');
      console.log('   3. Antivirus software');
    } else {
      console.log('❌ Unexpected error. Please:');
      console.log('   1. Check your internet connection');
      console.log('   2. Verify Gmail credentials');
      console.log('   3. Try again in a few minutes');
    }
  }
  
  rl.close();
}

console.log('═══════════════════════════════════════════════════════');
console.log('   Gmail SMTP Test for EdTech Email OTP');
console.log('═══════════════════════════════════════════════════════\n');

testGmail().catch(error => {
  console.error('Fatal error:', error);
  rl.close();
});
