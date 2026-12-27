# pack2.sh sky|villa|palace : รวมภาพเรนเดอร์สามธีมหลังเป็น assets (R = โฟลเดอร์ studio ปลายทาง)
T=$1; R=${R:-../../frontend/public/studio}; mkdir -p $R/assets/$T; A=$(realpath $R)/assets/$T; cd out/f/$T
W="-define webp:method=6 -define webp:alpha-quality=72"; case $T in sky) M="-modulate 101,108";; villa) M="-modulate 101,108";; palace) M="-modulate 102,104";; esac
p(){ convert $1 -resize $3! $M -quality ${4:-78} $W $A/$2.webp; }
# เงาใต้ซองจางหายก่อนถึงขอบล่าง ไม่งั้นเห็นเป็นเส้นตัด
g(){ local w=${3%x*} h=${3#*x}; convert $1 -resize $3! $M \( -clone 0 -alpha extract \) \( -size ${w}x$((h-78)) xc:white -size ${w}x70 gradient:white-black -size ${w}x8 xc:black -append \) \( -clone 1,2 -compose multiply -composite \) -delete 1,2 -compose copyopacity -composite -quality 78 $W $A/$2.webp; }
p p/frame-top.png frame-top 1000x1200 & p p/frame-bot.png frame-bottom 1000x1200 & p p/swag.png wisteria 1100x616 & p p/spray.png spray 560x560 & wait
p p/table.png table 1000x800 & p p/barn.png barn 1000x980 & p p/petals.png petals 480x80 & g p/gback.png gift-back 900x1071 & g p/gfront.png gift-front 1040x750 & wait
p hero.png palms 900x1950 80 & p env.png envelope 1080x2340 80 & wait
case $T in
 sky) montage p/dove[0-7].png -background none -tile 8x -geometry 260x260+0+0 miff:- | convert - -quality 80 $W $A/dove.webp; for i in 0 1 2 3; do convert p/cloud$i.png -quality 76 $W $A/cloud$i.webp; done;;
 villa) convert p/swan.png -quality 82 $W $A/swan.webp; convert p/floret.png -resize 576x96! -modulate 122,88 -quality 80 $W $A/floret.webp;;
 palace) for i in 0 1; do p p/chan$i.png chan$i 800x860 80; done;;
esac
for k in 0 1 2 3 4 5 6 7; do (f=$(for i in 0 1 2 3 4 5 6 7; do n=$((k*8+i)); a=$(printf %03d $n); if [ -f $a.png ]; then echo $a.png; else ls 0??.png low0??.png 2>/dev/null | awk -v n=$n '{x=$0;gsub(/[^0-9]/,"",x);d=x-n;if(d<0)d=-d;if(m==""||d<m){m=d;b=$0}}END{print b}'; echo "ขาดเฟรม $a" >&2; fi; done); montage $f -tile 4x -geometry 640x1387!+0+0 miff:- | convert - $M -quality 72 -define webp:method=6 $A/open-$k.webp) & [ $((k%3)) = 2 ] && wait; done; wait
du -sh $A
