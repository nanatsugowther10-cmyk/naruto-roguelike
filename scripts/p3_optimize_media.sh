#!/usr/bin/env bash
# ==============================================================================
# P3 Pre-Launch Media Optimizer (macOS / Linux / Git Bash)
# - Deletes 4 obsolete/orphan JPG backgrounds (~9.2 MB freed instantly)
# - Compresses 4 summon MP4 videos (28.7 MB -> ~4-6 MB, 720p H.264 + AAC 96k + faststart)
# - Compresses 7 M4A music tracks (21.5 MB -> ~7-9 MB, AAC 96k)
# Originals are backed up into _media_backup/ before replacing.
# ==============================================================================
set -euo pipefail

echo "=== 1. Suppression des 4 fonds JPG obsoletes / orphelins ==="
for f in \
  "assets/backgrounds/bg_campt.jpg" \
  "assets/backgrounds/bg_elite_arena.jpg" \
  "assets/backgrounds/bg_boss_bridge.jpg" \
  "assets/backgrounds/bg_boss_valley.jpg"; do
  if [ -f "$f" ]; then
    rm -f "$f"
    echo "  [SUPPRIME] $f"
  fi
done

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo ""
  echo "[INFO] ffmpeg n'est pas installe. Installe-le (brew install ffmpeg / apt install ffmpeg) puis relance ./scripts/p3_optimize_media.sh"
  exit 0
fi

mkdir -p _media_backup/videos _media_backup/audio

echo ""
echo "=== 2. Compression des 4 videos d'invocation (720p H.264 CRF 26 + faststart) ==="
for src in assets/videos/*.mp4; do
  [ -f "$src" ] || continue
  base=$(basename "$src")
  bak="_media_backup/videos/$base"
  tmp="${src}.tmp.mp4"
  before=$(du -h "$src" | cut -f1)
  [ -f "$bak" ] || cp "$src" "$bak"
  ffmpeg -y -loglevel error -i "$src" -vf "scale='min(1280,iw)':-2" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k "$tmp"
  mv "$tmp" "$src"
  after=$(du -h "$src" | cut -f1)
  echo "  $base : $before -> $after"
done

echo ""
echo "=== 3. Compression des 7 pistes musicales (AAC 96 kbps) ==="
for src in assets/audio/*.m4a; do
  [ -f "$src" ] || continue
  base=$(basename "$src")
  bak="_media_backup/audio/$base"
  tmp="${src}.tmp.m4a"
  before=$(du -h "$src" | cut -f1)
  [ -f "$bak" ] || cp "$src" "$bak"
  ffmpeg -y -loglevel error -i "$src" -vn -c:a aac -b:a 96k -movflags +faststart "$tmp"
  mv "$tmp" "$src"
  after=$(du -h "$src" | cut -f1)
  echo "  $base : $before -> $after"
done

echo ""
echo "Termine ! Verifie le son et les videos en jeu, puis supprime _media_backup/."
