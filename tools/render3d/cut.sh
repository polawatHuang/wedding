# ตัดหนัง: ข้ามเฟรมแรกที่ปุ่มยังไม่หาย ตัดช่วงแสงขาวของกุหลาบให้สั้น แล้วย่อไฟล์ให้เล็กพอสำหรับเน็ตมือถือ
F=${TMPDIR:-/tmp}/film; O=../../frontend/public/film; mkdir -p $O
one(){ id=$1; sel=$2; ffmpeg -v error -y -framerate 25 -i $F/$id/%04d.jpg -vf "select='$sel',setpts=N/25/TB,scale=540:1108:flags=lanczos,format=yuv420p" -r 25 -c:v libx264 -preset slow -crf 28 -profile:v high -movflags +faststart -an $O/$id.mp4
 ffmpeg -v error -y -i $O/$id.mp4 -frames:v 1 -c:v libwebp -quality 78 $O/$id.webp; ffmpeg -v error -y -sseof -0.2 -i $O/$id.mp4 -frames:v 1 -c:v libwebp -quality 80 $O/$id-end.webp
 ffmpeg -v error -y -i $O/$id-end.webp -vf "crop=340:340:100:$3,scale=96:96" -c:v libwebp -quality 78 $O/$id-dot.webp
 ffmpeg -v error -y -i $O/$id-end.webp -vf "crop=540:400:0:560,scale=960:-2,gblur=sigma=9" -c:v libwebp -quality 60 $O/$id-wide.webp; }
one lotus 'gte(n,6)' 470 & one rose 'gte(n,6)*not(between(n,88,112))' 560 & wait; one space 'gte(n,6)' 440 & one palace "gte(n,6)" 560 & wait; one zoo 'gte(n,6)' 480; ls -la $O
