import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

console.log('🔧 Testing Gmail SMTP Connection...\n');
console.log('Configuration:');
console.log(`   Host: ${process.env.SMTP_HOST}`);
console.log(`   Port: ${process.env.SMTP_PORT}`);
console.log(`   User: ${process.env.SMTP_USER}`);
console.log(`   Pass: ${process.env.SMTP_PASS ? '***' + process.env.SMTP_PASS.slice(-4) : 'NOT SET'}`);
console.log('');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

async function testEmail() {
  try {
    console.log('1️⃣ Verifying SMTP connection...');
    await transporter.verify();
    console.log('   ✅ Connection successful!\n');
    
    console.log('2️⃣ Sending test email...');
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.SMTP_USER,
      subject: '✅ EdTech Email OTP - Test Successful!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0f62fe;">🎉 Gmail SMTP is Working!</h2>
          <p>Your EdTech Identity Security Framework can now send Email OTP codes.</p>
          <div style="background: #f4f4f4; padding: 20px; margin: 20px 0; border-left: 4px solid #0f62fe;">
            <p style="margin: 0;"><strong>Configuration:</strong></p>
            <p style="margin: 5px 0;">Host: ${process.env.SMTP_HOST}</p>
            <p style="margin: 5px 0;">Port: ${process.env.SMTP_PORT}</p>
            <p style="margin: 5px 0;">Email: ${process.env.SMTP_USER}</p>
          </div>
          <p><strong>✅ Email OTP is ready to use!</strong></p>
          <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">EdTech Identity Security Framework</p>
        </div>
      `
    });
    
    console.log('   ✅ Email sent successfully!');
    console.log(`   📧 Message ID: ${info.messageId}\n`);
    
    console.log('🎉 SUCCESS! Gmail SMTP is working!\n');
    console.log('Next steps:');
    console.log('1. Restart your server: npm run dev');
    console.log('2. Login to your account');
    console.log('3. Go to MFA Setup');
    console.log('4. Choose "Email OTP"');
    console.log('5. Check your Gmail inbox for the verification code');
    console.log('');
    console.log('✅ Email OTP is ready to use!');
    
  } catch (error) {
    console.log('   ❌ Failed!\n');
    console.error('Error:', error.message);
    console.log('\n🔧 Troubleshooting:');
    
    if (error.message.includes('Invalid login')) {
      console.log('❌ Invalid credentials. Please check:');
      console.log('   1. Email address is correct');
      console.log('   2. App Password is correct (no spaces)');
      console.log('   3. 2FA is enabled on Gmail');
    } else if (error.message.includes('ETIMEDOUT')) {
      console.log('❌ Connection timeout. Please check:');
      console.log('   1. Your internet connection');
      console.log('   2. Firewall settings');
    } else {
      console.log('❌ Unexpected error. Please check your configuration.');
    }
  }
}

testEmail();
