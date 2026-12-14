$ErrorActionPreference = "Stop"

Write-Host "==============================================="
Write-Host " Kitchen Diaries - Local Desktop Setup"
Write-Host "==============================================="

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  throw "Docker is required. Install/start Docker Desktop, then run this script again."
}

if (-not (Test-Path ".env")) {
  if (-not (Test-Path ".env.local.example")) {
    throw ".env.local.example is missing."
  }
  Copy-Item ".env.local.example" ".env"
  Write-Host "Created .env from .env.local.example"
  Write-Host "IMPORTANT: review JWT_SECRET and any existing project environment values."
}

Write-Host "Starting PostgreSQL..."
docker compose up -d postgres

Write-Host "Waiting for PostgreSQL health..."
for ($i = 0; $i -lt 30; $i++) {
  $health = docker inspect --format='{{.State.Health.Status}}' kd-postgres 2>$null
  if ($health -eq "healthy") { break }
  Start-Sleep -Seconds 2
}

$health = docker inspect --format='{{.State.Health.Status}}' kd-postgres 2>$null
if ($health -ne "healthy") {
  throw "PostgreSQL did not become healthy. Run: docker compose logs postgres"
}

Write-Host "Generating Prisma Client..."
npx prisma generate

Write-Host "Resetting and applying the local schema..."
npx prisma db push --force-reset
npm run seed:desktop

Write-Host ""
Write-Host "==============================================="
Write-Host " Desktop database is ready."
Write-Host "==============================================="
Write-Host "Login: owner@kitchendiaries.local"
Write-Host "Password: Demo@12345"
Write-Host "Activation: KD-DEMO-PRO-12M"
Write-Host ""
Write-Host "Start app: npm run dev"
Write-Host "==============================================="
