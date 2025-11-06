# Generate API Keys for ProgressPath CMS
# This script generates secure API keys for the marketing site and user app

function Generate-APIKey {
    param([int]$Length = 64)
    -join ((48..57) + (65..90) + (97..122) | Get-Random -Count $Length | ForEach-Object {[char]$_})
}

Write-Host "`n=== Generating API Keys for ProgressPath CMS ===" -ForegroundColor Green
Write-Host ""

$marketingKey = Generate-APIKey -Length 64
$appKey = Generate-APIKey -Length 64

Write-Host "Marketing Site Key:" -ForegroundColor Yellow
Write-Host $marketingKey -ForegroundColor White
Write-Host ""
Write-Host "User App Key:" -ForegroundColor Yellow
Write-Host $appKey -ForegroundColor White
Write-Host ""
Write-Host "=== CMS Configuration ===" -ForegroundColor Cyan
Write-Host "Add this to Vercel CMS project environment variables:" -ForegroundColor Yellow
Write-Host "CMS_API_KEY=$marketingKey,$appKey" -ForegroundColor White
Write-Host ""
Write-Host "=== Marketing Site Configuration ===" -ForegroundColor Cyan
Write-Host "Add this to Vercel marketing site environment variables:" -ForegroundColor Yellow
Write-Host "CMS_API_KEY=$marketingKey" -ForegroundColor White
Write-Host ""
Write-Host "=== User App Configuration ===" -ForegroundColor Cyan
Write-Host "Add this to Vercel user app environment variables:" -ForegroundColor Yellow
Write-Host "CMS_API_KEY=$appKey" -ForegroundColor White
Write-Host ""
Write-Host "=== Next Steps ===" -ForegroundColor Green
Write-Host "1. Copy the keys above" -ForegroundColor White
Write-Host "2. Add them to Vercel environment variables for each project" -ForegroundColor White
Write-Host "3. Redeploy the CMS if keys were changed" -ForegroundColor White
Write-Host "4. Store these keys securely (password manager, secret management)" -ForegroundColor White
Write-Host "5. Never commit these keys to version control" -ForegroundColor White
Write-Host ""

