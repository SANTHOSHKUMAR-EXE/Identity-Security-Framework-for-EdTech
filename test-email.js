// Quick test script to verify email configuration
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

async function testEmail() {
  console.log('🔍 Testing Email Configuration...\n');
  
  // Check if SMTP credentials are configured
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('❌ SMTP credentials not configured!');
    console.log('\n📝 Please update your .env file with:');
    console.log('   SMTP_HOST=smtp.gmail.com');
    console.log('   SMTP_PORT=587');
    console.log('   SMTP_SECURE=false');
    console.log('   SMTP_USER=your-email@gmail.com');
    console.log('   SMTP_PASS=your-app-password');
    console.log('\n📖 See QUICK_EMAIL_SETUP.md for detailed instructions');
    process.exit(1);
  }

  console.log('✅ SMTP credentials found');
  console.log(`   Host: ${process.env.SMTP_HOST}`);
  console.log(`   Port: ${process.env.SMTP_PORT}`);
  console.log(`   User: ${process.env.SMTP_USER}`);
  console.log(`   From: ${process.env.EMAIL_FROM}\n`);

  // Create transporter
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  try {
    console.log('🔌 Verifying SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection successful!\n');

    // Send test email
    console.log('📧 Sending test email...');
    const testOTP = '123456';
    
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'EdTech Security <noreply@edtech.com>',
      to: process.env.SMTP_USER,
      subject: 'EdTech Security - Email Test',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #0f62fe 0%, #8a3ffc 100%); color: white; padding: 30px; text-align: center;">
            <h1>🔒 EdTech Identity Security</h1>
          </div>
          <div style="padding: 30px; background: white;">
            <h2>Email Configuration Test</h2>
            <p>Congratulations! Your email configuration is working correctly.</p>
            <div style="background: #f4f4f4; border-left: 4px solid #0f62fe; padding: 20px; margin: 20px 0; text-align: center;">
              <p style="margin: 0; color: #666;">Test OTP Code</p>
              <div style="font-size: 36px; font-weight: bold; color: #0f62fe; letter-spacing: 8px; margin: 10px 0;">
                ${testOTP}
              </div>
            </div>
            <p>You can now use Email OTP for multi-factor authentication!</p>
          </div>
          <div style="background: #262626; color: #c6c6c6; padding: 20px; text-align: center; font-size: 12px;">
            <p>© ${new Date().getFullYear()} EdTech Identity Security Framework</p>
          </div>
        </div>
      `
    });

    console.log('✅ Test email sent successfully!');
    console.log(`   Message ID: ${info.messageId}`);
    console.log(`\n📬 Check your inbox at: ${process.env.SMTP_USER}`);
    console.log('\n🎉 Email configuration is working! You can now use Email OTP.\n');
    
  } catch (error) {
    console.log('❌ Email test failed!');
    console.log(`   Error: ${error.message}\n`);
    
    if (error.message.includes('Invalid login')) {
      console.log('💡 Troubleshooting tips:');
      console.log('   1. For Gmail: Use App Password, not regular password');
      console.log('   2. Enable 2-Step Verification first');
      console.log('   3. Generate App Password at: https://myaccount.google.com/apppasswords');
      console.log('   4. Use the 16-character password in SMTP_PASS\n');
    } else if (error.message.includes('ECONNREFUSED')) {
      console.log('💡 Troubleshooting tips:');
      console.log('   1. Check SMTP_HOST and SMTP_PORT are correct');
      console.log('   2. Check your firewall settings');
      console.log('   3. Try a different network\n');
    }
    
    console.log('📖 See EMAIL_SETUP.md for detailed troubleshooting\n');
    process.exit(1);
  }
}

testEmail();
