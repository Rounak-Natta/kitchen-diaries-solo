$ErrorActionPreference = "Stop"

$legacySeederFiles = @(
  "prisma/seed.ts",
  "prisma/seed-categories.ts",
  "prisma/seed-variations.ts",
  "prisma/seed-addons.ts",
  "prisma/seed-inventory.ts",
  "prisma/seed-menu.ts",
  "prisma/seed-recipes.ts"
)

foreach ($file in $legacySeederFiles) {
  if (Test-Path $file) {
    Remove-Item $file -Force
    Write-Host "Deleted $file"
  }
}

Write-Host ""
Write-Host "Legacy seeders removed."
Write-Host "The new entry point is prisma/seed-demo.ts."
