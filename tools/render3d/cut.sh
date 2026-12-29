# ตัดหนังหน้าแรก: ข้ามเฟรมแรกที่ปุ่มยังไม่หาย แล้วย่อไฟล์ให้เล็กพอสำหรับเน็ตมือถือ แต่ยังคมบนจอละเอียด
# one <ธีม> <กรอบวงกลมเล็ก ขนาด:x:y> <แถบพื้นหลังจอคอม y> หน่วยเป็นพิกเซลของภาพที่ย่อเหลือกว้าง 720 · ภาพนิ่งตอนจบถ่ายด้วย still.js คมกว่าวิดีโอ เพราะเป็นภาพแรกที่ลูกค้าเห็น · ส่งชื่อธีมมาเพื่อทำเฉพาะธีมนั้น
F=${TMPDIR:-/tmp}/film; O=../../frontend/public/film; mkdir -p $O; ONLY=$1
one(){ id=$1; [ -z "$ONLY" ] || [ "$ONLY" = $id ] || return 0; [ -d $F/$id ] || return 0
 ffmpeg -v error -y -framerate 25 -i $F/$id/%04d.jpg -vf "select='gte(n,11)',setpts=N/25/TB,format=yuv420p" -r 25 -c:v libx264 -preset slow -crf 23 -profile:v high -movflags +faststart -an $O/$id.mp4
 # ภาพนิ่งมาจากเฟรมที่ถ่ายตรงๆ ไม่ผ่านการบีบของวิดีโอ
 convert $F/$id/0011.jpg -quality 82 $O/$id.webp; [ -f $F/$id-end.png ] && convert $F/$id-end.png -quality 86 $O/$id-end.webp
 IFS=: read -r w x y <<< "$2"; convert $O/$id-end.webp -resize 720x -crop ${w}x$w+$x+$y +repage -resize 144x144 -quality 82 $O/$id-dot.webp
 convert $O/$id-end.webp -resize 720x -crop 720x533+0+$3 +repage -resize 960x -blur 0x12 -quality 62 $O/$id-wide.webp; }
one velvet 420:60:210 150 & one gatsby 460:150:130 100 & wait; one mauve 380:30:200 100 & one dusk 360:180:260 150 & wait; one pearl 360:190:180 200; ls -la $O
