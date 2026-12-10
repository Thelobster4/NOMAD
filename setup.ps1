$ErrorActionPreference = 'Stop'

Write-Host "Checking Node.js..." -ForegroundColor Cyan
$nodeVersionText = node --version
if ($LASTEXITCODE -ne 0) {
  throw "Node.js is not installed. Install Node.js 22.13 or newer, then rerun this script."
}
$nodeVersion = [version]($nodeVersionText.TrimStart('v'))
if ($nodeVersion -lt [version]'22.13.0') {
  throw "Node.js 22.13 or newer is required. Detected $nodeVersionText."
}

Write-Host "Installing JavaScript dependencies..." -ForegroundColor Cyan
npm.cmd install
if ($LASTEXITCODE -ne 0) { throw "npm.cmd install failed." }

Write-Host "Installing Expo-compatible native dependencies..." -ForegroundColor Cyan
npx.cmd expo install react-native-screens react-native-safe-area-context
if ($LASTEXITCODE -ne 0) { throw "Expo dependency installation failed." }

Write-Host "NOMAD is ready. Start it with: npx.cmd expo start" -ForegroundColor Green
