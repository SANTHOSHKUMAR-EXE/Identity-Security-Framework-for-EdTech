import nodemailer from 'nodemailer';

const testConfigurations = [
  {
    name: 'Port 465 (SSL)',
    config: {
      host: 'namastehenry.in',
      port: 465,
      secure: true,
      auth: {
        user: 'ibm@namastehenry.in',
        pass: 'mD53LBSPMnU695Cp'
      },
      tls: {
        rejectUnauthorized: false
      }
    }
  },
  {
    name: 'Port 587 (STARTTLS)',
    config: {
      host: 'namastehenry.in',
      port: 587,
      secure: false,
      auth: {
        user: 'ibm@namastehenry.in',
        pass: 'mD53LBSPMnU695Cp'
      },
      requireTLS: true,
      tls: {
        rejectUnauthorized: false
      }
    }
  },
  {
    name: 'Port 25 (Plain)',
    config: {
      host: 'namastehenry.in',
      port: 25,
      secure: false,
      auth: {
        user: 'ibm@namastehenry.in',
        pass: 'mD53LBSPMnU695Cp'
      },
      tls: {
        rejectUnauthorized: false
      }
    }
  }
];

async function testConfiguration(name, config) {
  console.log(`\n🔍 Testing: ${name}`);
  console.log(`   Host: ${config.host}:${config.port}`);
  console.log(`   Secure: ${config.secure}`);
  
  const transporter = nodemailer.createTransport(config);
  
  try {
    await transporter.verify();
    console.log(`✅ ${name} - Connection successful!`);
    
    // Try sending a test email
    console.log('   📧 Attempting to send test email...');
    const info = await transporter.sendMail({
      from: 'EdTech Security <ibm@namastehenry.in>',
      to: 'ibm@namastehenry.in',
      subject: 'SMTP Test - EdTech Security',
      text: 'This is a test email to verify SMTP configuration.',
      html: '<h1>SMTP Test</h1><p>This is a test email to verify SMTP configuration.</p>'
    });
    
    console.log(`✅ Email sent successfully!`);
    console.log(`   Message ID: ${info.messageId}`);
    return true;
  } catch (error) {
    console.log(`❌ ${name} - Failed`);
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('🚀 SMTP Connection Test Suite');
  console.log('================================\n');
  console.log('Testing SMTP server: namastehenry.in');
  console.log('User: ibm@namastehenry.in\n');
  
  let successCount = 0;
  
  for (const test of testConfigurations) {
    const success = await testConfiguration(test.name, test.config);
    if (success) {
      successCount++;
      console.log('\n✅ WORKING CONFIGURATION FOUND!');
      console.log('   Use this configuration in your .env file:');
      console.log(`   SMTP_HOST=${test.config.host}`);
      console.log(`   SMTP_PORT=${test.config.port}`);
      console.log(`   SMTP_SECURE=${test.config.secure}`);
      break;
    }
  }
  
  if (successCount === 0) {
    console.log('\n❌ All configurations failed!');
    console.log('\n🔧 Troubleshooting steps:');
    console.log('   1. Verify your SMTP credentials are correct');
    console.log('   2. Check if your firewall is blocking SMTP ports (25, 465, 587)');
    console.log('   3. Verify the SMTP server hostname is correct');
    console.log('   4. Contact your email provider for correct SMTP settings');
    console.log('   5. Check if your ISP blocks outgoing SMTP connections');
  }
}

runTests().catch(console.error);
