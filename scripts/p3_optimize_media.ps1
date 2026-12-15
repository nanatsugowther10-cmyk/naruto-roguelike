# ==============================================================================
# P3 Pre-Launch Media Optimizer (Windows PowerShell)
# - Deletes 4 obsolete/orphan JPG backgrounds (~9.2 MB freed instantly)
# - Compresses 4 summon MP4 videos (28.7 MB -> ~4-6 MB, 720p H.264 + AAC 96k + faststart)
# - Compresses 7 M4A music tracks (21.5 MB -> ~7-9 MB, AAC 96k)
# Originals are backed up into _media_backup/ before replacing.
# ==============================================================================
$ErrorActionPreference = "Stop"

Write-Host "=== 1. Suppression des 4 fonds JPG obsoletes / orphelins ===" -ForegroundColor Cyan
$toDelete = @(
  "assets/backgrounds/bg_campt.jpg",
  "assets/backgrounds/bg_elite_arena.jpg",
  "assets/backgrounds/bg_boss_bridge.jpg",
  "assets/backgrounds/bg_boss_valley.jpg"
)
foreach ($f in $toDelete) {
  if (Test-Path $f) {
    Remove-Item $f -Force
    Write-Host "  [SUPPRIME] $f" -ForegroundColor Green
  }
}

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
  Write-Host "`n[INFO] ffmpeg n'est pas installe. Pour compresser videos & audio :" -ForegroundColor Yellow
  Write-Host "  winget install Gyan.FFmpeg" -ForegroundColor White
  Write-Host "Puis relance ce script : .\scripts\p3_optimize_media.ps1" -ForegroundColor White
  exit 0
}

New-Item -ItemType Directory -Force -Path "_media_backup/videos", "_media_backup/audio" | Out-Null

Write-Host "`n=== 2. Compression des 4 videos d'invocation (720p H.264 CRF 26 + faststart) ===" -ForegroundColor Cyan
Get-ChildItem "assets/videos/*.mp4" | ForEach-Object {
  $src = $_.FullName
  $bak = "_media_backup/videos/$($_.Name)"
  $tmp = "$src.tmp.mp4"
  $before = [math]::Round($_.Length / 1MB, 2)
  if (-not (Test-Path $bak)) { Copy-Item $src $bak }
  & ffmpeg -y -loglevel error -i $src -vf "scale='min(1280,iw)':-2" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k $tmp
  Move-Item $tmp $src -Force
  $after = [math]::Round((Get-Item $src).Length / 1MB, 2)
  Write-Host "  $($_.Name) : $before MB -> $after MB" -ForegroundColor Green
}

Write-Host "`n=== 3. Compression des 7 pistes musicales (AAC 96 kbps) ===" -ForegroundColor Cyan
Get-ChildItem "assets/audio/*.m4a" | ForEach-Object {
  $src = $_.FullName
  $bak = "_media_backup/audio/$($_.Name)"
  $tmp = "$src.tmp.m4a"
  $before = [math]::Round($_.Length / 1MB, 2)
  if (-not (Test-Path $bak)) { Copy-Item $src $bak }
  & ffmpeg -y -loglevel error -i $src -vn -c:a aac -b:a 96k -movflags +faststart $tmp
  Move-Item $tmp $src -Force
  $after = [math]::Round((Get-Item $src).Length / 1MB, 2)
  Write-Host "  $($_.Name) : $before MB -> $after MB" -ForegroundColor Green
}

Write-Host "`nTermine ! Verifie le son et les videos en jeu, puis tu pourras supprimer le dossier _media_backup/." -ForegroundColor Yellow
