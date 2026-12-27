#!/bin/bash
# สร้างภาพใบเล็ก (-s.webp) ให้หน้าแรก จอธรรมดาจึงไม่ต้องโหลดใบเต็ม: bash small.sh [ธีม ...]
cd "$(dirname "$0")/../../frontend/public/studio" || exit 1
s(){ convert "$1" -resize "$2x" -quality 78 -define webp:method=6 "${1%.*}-s.webp"; }
if [ $# -gt 0 ]; then for t in "$@"; do s "assets/$t/palms.webp" 560; done; exit; fi
for f in assets/palms.webp $(ls assets/*/palms.webp | grep -v "sage\|blue\|lavender"); do s "$f" 560 & done; wait
s assets/envelope.webp 540; s assets/gift-back.webp 450; s assets/gift-front.webp 520; s assets/gift-card.webp 420; s og/rose.jpg 640
