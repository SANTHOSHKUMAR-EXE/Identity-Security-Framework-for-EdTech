# Gmail SMTP Setup Script for Windows PowerShell

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Gmail SMTP Setup for Email OTP" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "This script will help you configure Gmail SMTP for Email OTP." -ForegroundColor Yellow
Write-Host ""

# Step 1
Write-Host "STEP 1: Enable 2-Factor Authentication" -ForegroundColor Green
Write-Host "----------------------------------------"
Write-Host "1. Open this URL in your browser:"
Write-Host "   https://myaccount.google.com/security" -ForegroundColor Cyan
Write-Host "2. Find '2-Step Verification' and enable it"
Write-Host "3. Follow the setup wizard"
Write-Host ""
$step1 = Read-Host "Have you enabled 2FA? (yes/no)"

if ($step1 -ne "yes") {
    Write-Host ""
    Write-Host "Please enable 2FA first, then run this script again." -ForegroundColor Red
    exit
}

# Step 2
Write-Host ""
Write-Host "STEP 2: Generate App Password" -ForegroundColor Green
Write-Host "----------------------------------------"
Write-Host "1. Open this URL in your browser:"
Write-Host "   https://myaccount.google.com/apppasswords" -ForegroundColor Cyan
Write-Host "2. Select 'Mail' and 'Windows Computer'"
Write-Host "3. Click 'Generate'"
Write-Host "4. Copy the 16-character password (format: xxxx xxxx xxxx xxxx)"
Write-Host ""

$gmail = Read-Host "Enter your Gmail address (e.g., yourname@gmail.com)"
$appPassword = Read-Host "Enter your App Password (16 characters, spaces will be removed)"

# Remove spaces from app password
$appPassword = $appPassword -replace '\s', ''

Write-Host ""
Write-Host "STEP 3: Updating .env file..." -ForegroundColor Green
Write-Host "----------------------------------------"

# Read current .env
$envContent = Get-Content .env -Raw

# Replace SMTP settings
$envContent = $envContent -replace 'SMTP_HOST=.*', "SMTP_HOST=smtp.gmail.com"
$envContent = $envContent -replace 'SMTP_PORT=.*', "SMTP_PORT=587"
$envContent = $envContent -replace 'SMTP_SECURE=.*', "SMTP_SECURE=false"
$envContent = $envContent -replace 'SMTP_USER=.*', "SMTP_USER=$gmail"
$envContent = $envContent -replace 'SMTP_PASS=.*', "SMTP_PASS=$appPassword"
$envContent = $envContent -replace 'EMAIL_FROM=.*', "EMAIL_FROM=EdTech Security <$gmail>"

# Save updated .env
$envContent | Set-Content .env -NoNewline

Write-Host "✅ .env file updated successfully!" -ForegroundColor Green
Write-Host ""

# Step 4
Write-Host "STEP 4: Test Gmail SMTP Connection" -ForegroundColor Green
Write-Host "----------------------------------------"
$test = Read-Host "Do you want to test the connection now? (yes/no)"

if ($test -eq "yes") {
    Write-Host ""
    Write-Host "Testing Gmail SMTP connection..." -ForegroundColor Yellow
    Write-Host ""
    
    # Run the test script
    node test-gmail-smtp.js
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Restart your server: npm run dev"
Write-Host "2. Login to your account"
Write-Host "3. Go to MFA Setup"
Write-Host "4. Choose 'Email OTP'"
Write-Host "5. Check your Gmail inbox for the verification code"
Write-Host ""
Write-Host "Your Gmail SMTP is now configured! 🎉" -ForegroundColor Green
Write-Host ""
