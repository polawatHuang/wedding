# ตัดหนังหน้าแรก: ข้ามเฟรมแรกที่ปุ่มยังไม่หาย แล้วย่อไฟล์ให้เล็กพอสำหรับเน็ตมือถือ แต่ยังคมบนจอละเอียด
# one <ธีม> <กรอบวงกลมเล็ก ขนาด:x:y> <แถบพื้นหลังจอคอม y> หน่วยเป็นพิกเซลของหนังกว้าง 720 · ส่งชื่อธีมมาเพื่อทำเฉพาะธีมนั้น
F=${TMPDIR:-/tmp}/film; O=../../frontend/public/film; mkdir -p $O; ONLY=$1
one(){ id=$1; [ -z "$ONLY" ] || [ "$ONLY" = $id ] || return 0; [ -d $F/$id ] || return 0
 ffmpeg -v error -y -framerate 25 -i $F/$id/%04d.jpg -vf "select='gte(n,11)',setpts=N/25/TB,scale=720:1476:flags=lanczos,format=yuv420p" -r 25 -c:v libx264 -preset slow -crf 27 -profile:v high -movflags +faststart -an $O/$id.mp4
 # ภาพนิ่งมาจากเฟรมที่ถ่ายตรงๆ ไม่ผ่านการบีบของวิดีโอ
 convert $F/$id/0011.jpg -resize 720x1476! -quality 80 $O/$id.webp; convert $(ls $F/$id/*.jpg | tail -1) -resize 720x1476! -quality 82 $O/$id-end.webp
 IFS=: read -r w x y <<< "$2"; convert $O/$id-end.webp -crop ${w}x$w+$x+$y +repage -resize 144x144 -quality 82 $O/$id-dot.webp
 convert $O/$id-end.webp -crop 720x533+0+$3 +repage -resize 960x -blur 0x12 -quality 62 $O/$id-wide.webp; }
one vellum 300:0:590 300 & one etch 470:125:560 600 & wait; one jade 420:90:1080 940 & one podere 470:130:920 900 & wait; one arch 430:240:760 700; ls -la $O
