import nodemailer from 'nodemailer';

const alternativeHosts = [
  'namastehenry.in',
  'mail.namastehenry.in',
  'smtp.namastehenry.in',
  'webmail.namastehenry.in',
  'mx.namastehenry.in'
];

const ports = [587, 465, 25, 2525];

async function testHost(host, port) {
  const config = {
    host: host,
    port: port,
    secure: port === 465,
    auth: {
      user: 'ibm@namastehenry.in',
      pass: 'mD53LBSPMnU695Cp'
    },
    connectionTimeout: 5000,
    tls: {
      rejectUnauthorized: false
    }
  };

  const transporter = nodemailer.createTransport(config);
  
  try {
    await transporter.verify();
    console.log(`✅ SUCCESS: ${host}:${port}`);
    return { host, port, success: true };
  } catch (error) {
    console.log(`❌ Failed: ${host}:${port} - ${error.message}`);
    return { host, port, success: false, error: error.message };
  }
}

async function runTests() {
  console.log('🔍 Testing Alternative SMTP Hostnames\n');
  console.log('This will test different hostname variations...\n');
  
  const results = [];
  
  for (const host of alternativeHosts) {
    console.log(`\n📡 Testing: ${host}`);
    for (const port of ports) {
      const result = await testHost(host, port);
      results.push(result);
      if (result.success) {
        console.log('\n🎉 WORKING CONFIGURATION FOUND!');
        console.log(`\nUpdate your .env file with:`);
        console.log(`SMTP_HOST=${host}`);
        console.log(`SMTP_PORT=${port}`);
        console.log(`SMTP_SECURE=${port === 465}`);
        return;
      }
    }
  }
  
  console.log('\n❌ No working configuration found.');
  console.log('\n🔧 Next steps:');
  console.log('1. Check Windows Firewall settings');
  console.log('2. Contact your email provider for correct SMTP settings');
  console.log('3. Try using Gmail or SendGrid instead');
  console.log('4. Use TOTP (Authenticator App) - recommended!');
}

runTests().catch(console.error);
