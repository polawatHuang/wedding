# tpack.sh lotus|night : รวมภาพเรนเดอร์เป็น assets (ยังไม่มีภาพเต็มใช้ภาพร่างแทน)
T=$1; A=../../frontend/public/studio/assets/$T; mkdir -p $A ../../frontend/public/studio/og; [ $T = lotus ] && D=lo || D=ni; cd out/f/$D
W="-define webp:method=6 -define webp:alpha-quality=72"; [ $T = lotus ] && M="-modulate 101,118" || M="-modulate 100,106"
p(){ s=$1.png; [ -f $s ] || s=$1_low.png; [ -f $s ] || { echo "no $1"; return; }; convert $s -resize $3! $M -quality ${4:-78} $W $A/$2.webp; }
p frame-top frame-top 1000x1200 & p frame-bot frame-bottom 1000x1200 & p swag wisteria 1100x616 & p gback gift-back 900x1071 & wait
p gfront gift-front 1040x750 & p spray spray 560x560 & p table table 1000x800 & p barn barn 1000x980 & p petals petals 480x80 & p hero palms 900x1950 80 & wait
if [ $T = lotus ]; then
  # เงาใต้ซองจางหายก่อนถึงขอบล่าง
  for x in "gfront gift-front 1040x750" "gback gift-back 900x1071"; do set -- $x; convert $1.png -resize $3! \( -size $3 xc:white -gravity south -fill black -draw "rectangle 0,0 2000,0" \) -delete 1 $M \( -clone 0 -alpha extract \) \( -size ${3%x*}x$((${3#*x}-78)) xc:white -size ${3%x*}x70 gradient:white-black -size ${3%x*}x8 xc:black -append \) \( -clone 1,2 -compose multiply -composite \) -delete 1,2 -compose copyopacity -composite -quality 78 $W $A/$2.webp; done
  s=bowl.png; [ -f $s ] || s=bowl_low.png # เงาพื้นจาง ๆ ก่อนถึงขอบภาพ ไม่งั้นเห็นเป็นกรอบสี่เหลี่ยม
  convert $s -resize 760x700! \( -size 640x600 xc:white -bordercolor black -border 60x50 -crop 760x650+0+50 +repage -gravity north -background white -splice 0x50 -blur 0x22 \) \( -clone 0 -alpha extract \) \( -clone 1,2 -compose multiply -composite \) -delete 1,2 -compose copyopacity -composite $M -quality 78 $W $A/bowl.webp; s=conch.png; [ -f $s ] || s=conch_low180.png; convert $s -resize 640x640 -quality 80 $W $A/conch.webp; p krathong krathong 520x420
  ../../v/bin/python ../../b/fl.py
  F=(0??.png); if [ ${#F[@]} = 64 ]; then for k in 0 1 2 3 4 5 6 7; do (montage $(for i in 0 1 2 3 4 5 6 7; do printf "%03d.png " $((k*8+i)); done) -tile 4x -geometry 640x1387!+0+0 miff:- | convert - $M -quality 72 -define webp:method=6 $A/open-$k.webp) & done; wait; fi
  convert 000.png -resize 1080x2340! $M -quality 78 $A/envelope.webp; [ -f cp/039.png ] && montage cp/0??.png -background none -tile 8x -geometry 400x480+0+0 miff:- | convert - $M -quality 74 $W $A/couple.webp || { [ -f cp/low039.png ] && montage $(for i in $(seq 40); do echo cp/low039.png; done) -background none -tile 8x -geometry 400x480+0+0 miff:- | convert - -quality 60 $A/couple.webp; }
else
  p env envelope 1080x2340 80; p lantern lantern 480x640; convert moon.png -quality 90 -define webp:method=6 $A/moon.webp
  [ -f cp/011.png ] && montage cp/0??.png -background none -tile 6x -geometry 560x560+0+0 miff:- | convert - $M -quality 76 $W $A/couple.webp || montage $(for i in $(seq 12); do echo cp/low006.png; done) -background none -tile 6x -geometry 560x560+0+0 miff:- | convert - -quality 60 $A/couple.webp
fi
du -sh $A; ls $A
