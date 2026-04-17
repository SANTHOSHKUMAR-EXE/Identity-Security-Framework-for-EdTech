import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Log SMTP configuration on startup
console.log('📧 Email Service Configuration:');
console.log(`   Host: ${process.env.SMTP_HOST || 'namastehenry.in'}`);
console.log(`   Port: ${process.env.SMTP_PORT || 587}`);
console.log(`   Secure: ${process.env.SMTP_SECURE === 'true'}`);
console.log(`   User: ${process.env.SMTP_USER || 'ibm@namastehenry.in'}`);
console.log('');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'namastehenry.in',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || 'ibm@namastehenry.in',
    pass: process.env.SMTP_PASS || 'mD53LBSPMnU695Cp'
  },
  connectionTimeout: 10000, // 10 seconds
  greetingTimeout: 10000,
  socketTimeout: 10000,
  tls: {
    rejectUnauthorized: false
  }
});

export const sendOTPEmail = async (email, otp, userName) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'EdTech Security <ibm@namastehenry.in>',
    to: email,
    subject: 'Your EdTech Security Verification Code',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'IBM Plex Sans', Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 40px auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #0f62fe 0%, #8a3ffc 100%); color: white; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { padding: 40px 30px; }
          .otp-box { background: #f4f4f4; border-left: 4px solid #0f62fe; padding: 20px; margin: 30px 0; text-align: center; }
          .otp-code { font-size: 36px; font-weight: bold; color: #0f62fe; letter-spacing: 8px; margin: 10px 0; }
          .footer { background: #262626; color: #c6c6c6; padding: 20px; text-align: center; font-size: 12px; }
          .warning { background: #fff3cd; border-left: 4px solid #ff832b; padding: 15px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔒 EdTech Identity Security</h1>
          </div>
          <div class="content">
            <h2>Hello ${userName || 'User'},</h2>
            <p>You requested a verification code to access your account. Use the code below to complete your authentication:</p>
            
            <div class="otp-box">
              <p style="margin: 0; color: #666; font-size: 14px;">Your Verification Code</p>
              <div class="otp-code">${otp}</div>
              <p style="margin: 0; color: #666; font-size: 12px;">Valid for 5 minutes</p>
            </div>
            
            <p>If you didn't request this code, please ignore this email or contact support if you're concerned about your account security.</p>
            
            <div class="warning">
              <strong>⚠️ Security Notice:</strong> Never share this code with anyone. EdTech staff will never ask for your verification code.
            </div>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} EdTech Identity Security Framework</p>
            <p>This is an automated message, please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    console.log('📧 Attempting to send OTP email...');
    console.log(`   To: ${email}`);
    console.log(`   OTP: ${otp}`);
    console.log(`   SMTP: ${process.env.SMTP_HOST}:${process.env.SMTP_PORT}`);
    
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email sent successfully!');
    console.log(`   Message ID: ${info.messageId}`);
    console.log(`   Response: ${info.response}`);
    
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:');
    console.error(`   Error Type: ${error.name}`);
    console.error(`   Error Message: ${error.message}`);
    console.error(`   Error Code: ${error.code}`);
    
    // Provide helpful error messages
    let userMessage = error.message;
    if (error.code === 'ETIMEDOUT') {
      userMessage = 'SMTP server connection timed out. Please check your firewall settings or contact your email provider.';
    } else if (error.code === 'ECONNREFUSED') {
      userMessage = 'SMTP server refused connection. Please verify SMTP settings.';
    } else if (error.code === 'EAUTH') {
      userMessage = 'SMTP authentication failed. Please check your email credentials.';
    }
    
    return { 
      success: false, 
      error: userMessage,
      technicalError: error.message,
      errorCode: error.code
    };
  }
};

export const verifyEmailConfig = async () => {
  try {
    await transporter.verify();
    console.log('✅ Email configuration is valid');
    return { success: true, message: 'Email configuration is valid' };
  } catch (error) {
    console.error('❌ Email config error:', error);
    return { success: false, error: error.message };
  }
};

// Generic email sending function
export const sendEmail = async (to, subject, html) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'EdTech Security <ibm@namastehenry.in>',
    to,
    subject,
    html
  };

  try {
    console.log(`📧 Sending email to: ${to}`);
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error);
    return { success: false, error: error.message };
  }
};
