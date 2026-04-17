// Test your custom SMTP server
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: 'namastehenry.in',
  port: 587,
  secure: false,
  auth: {
    user: 'ibm@namastehenry.in',
    pass: 'mD53LBSPMnU695Cp'
  },
  tls: {
    rejectUnauthorized: false
  }
});

async function testEmail() {
  console.log('🔍 Testing your custom SMTP server...\n');
  console.log('📧 Server: namastehenry.in:465');
  console.log('👤 User: ibm@namastehenry.in\n');

  try {
    console.log('🔌 Verifying SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection successful!\n');

    console.log('📧 Sending test email...');
    const testOTP = '123456';
    
    const info = await transporter.sendMail({
      from: 'EdTech Security <ibm@namastehenry.in>',
      to: 'ibm@namastehenry.in',
      subject: 'EdTech Security - Email OTP Test',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #0f62fe 0%, #8a3ffc 100%); color: white; padding: 30px; text-align: center;">
            <h1>🔒 EdTech Identity Security</h1>
          </div>
          <div style="padding: 30px; background: white;">
            <h2>Email OTP Configuration Test</h2>
            <p>Congratulations! Your custom SMTP server is working correctly.</p>
            <div style="background: #f4f4f4; border-left: 4px solid #0f62fe; padding: 20px; margin: 20px 0; text-align: center;">
              <p style="margin: 0; color: #666;">Test OTP Code</p>
              <div style="font-size: 36px; font-weight: bold; color: #0f62fe; letter-spacing: 8px; margin: 10px 0;">
                ${testOTP}
              </div>
            </div>
            <p>You can now use Email OTP for multi-factor authentication!</p>
            <p><strong>Server:</strong> namastehenry.in:465</p>
            <p><strong>From:</strong> ibm@namastehenry.in</p>
          </div>
          <div style="background: #262626; color: #c6c6c6; padding: 20px; text-align: center; font-size: 12px;">
            <p>© ${new Date().getFullYear()} EdTech Identity Security Framework</p>
          </div>
        </div>
      `
    });

    console.log('✅ Test email sent successfully!');
    console.log(`   Message ID: ${info.messageId}`);
    console.log(`\n📬 Check your inbox at: ibm@namastehenry.in`);
    console.log('\n🎉 Email OTP is ready to use!\n');
    
  } catch (error) {
    console.log('❌ Email test failed!');
    console.log(`   Error: ${error.message}\n`);
    
    if (error.code === 'EAUTH') {
      console.log('💡 Authentication failed. Please check:');
      console.log('   1. Username: ibm@namastehenry.in');
      console.log('   2. Password: mD53LBSPMnU695Cp');
      console.log('   3. Make sure the email account exists');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('💡 Connection refused. Please check:');
      console.log('   1. Server: namastehenry.in');
      console.log('   2. Port: 465');
      console.log('   3. Firewall settings');
    }
    
    process.exit(1);
  }
}

testEmail();
