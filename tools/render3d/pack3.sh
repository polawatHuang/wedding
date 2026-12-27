# pack3.sh vine|coast|forest|fair : รวมภาพเรนเดอร์ธีม 7-10 เป็น assets (R = โฟลเดอร์ studio ปลายทาง)
T=$1; R=${R:-../../frontend/public/studio}; mkdir -p $R/assets/$T; A=$(realpath $R)/assets/$T; cd out/f/$T
W="-define webp:method=6 -define webp:alpha-quality=72"
p(){ [ -f $1 ] || { echo "ขาด $1"; return; }; convert $1 -resize $3! ${5:-} -quality ${4:-78} $W $A/$2.webp; }
# เงาใต้ซองจางหายก่อนถึงขอบล่าง ไม่งั้นเห็นเป็นเส้นตัด
g(){ local w=${3%x*} h=${3#*x}; convert $1 -resize $3! \( -clone 0 -alpha extract \) \( -size ${w}x$((h-78)) xc:white -size ${w}x70 gradient:white-black -size ${w}x8 xc:black -append \) \( -clone 1,2 -compose multiply -composite \) -delete 1,2 -compose copyopacity -composite -quality 78 $W $A/$2.webp; }
p p/frame-top.png frame-top 1000x1200 & p p/frame-bot.png frame-bottom 1000x1200 & p p/swag.png wisteria 1100x616 & p p/spray.png spray 560x560 & wait
p p/table.png table 1000x800 & p p/barn.png barn 1000x980 & p p/petals.png petals 480x80 & g p/gback.png gift-back 900x1071 & g p/gfront.png gift-front 1040x750 & wait
p hero.png palms 900x1950 80 & p p/env.png envelope 1080x2340 80 & wait
case $T in
 vine) p p/glass.png glass 560x860 82;;
 coast) p p/boat.png boat 420x500 82 & p p/dolph.png dolph 420x340 82 & p p/bottle.png bottle 320x610 82 & wait;;
 forest) p p/bell.png bell 240x512 82 & p p/wing.png wing 150x210 82 "-modulate 96,150" & p p/wing.png wing2 150x210 82 "-modulate 104,120,8" & wait;;
 space) p p/rocket.png rocket 210x430 84 & p p/moon.png moon 420x420 80 & p p/earth.png earth 420x420 80 & p p/flag.png flag 144x252 84 & p p/bloom.png bloom 180x180 82 & p p/moonmap.png moonmap 1024x512 74 & wait;;
 zoo) p p/park.png park 900x920 78 & p p/nod.png nod 520x620 84 & p p/fruit.png fruit 640x160 84 & montage p/feed0?.png p/feed1?.png -background none -tile 6x2 -geometry 440x440+0+0 miff:- | convert - -quality 80 $W $A/feed.webp & (F=; for k in 0 1 2 3 4; do for i in 0 1 2 3 4 5 6 7; do F="$F p/walk${k}_$i.png"; done; done; montage $F -background none -tile 8x5 -geometry 240x240+0+0 miff:- | convert - -quality 80 $W $A/walk.webp) & wait;;
 fair) for i in 0 1 2 3; do p p/gond$i.png gond$i 180x240 82; done; for i in 0 1 2 3 4; do p p/ball$i.png ball$i 200x250 82; done;;
esac
[ "$2" = nofilm ] || for k in 0 1 2 3 4 5 6 7; do (f=$(for i in 0 1 2 3 4 5 6 7; do printf '%03d.png ' $((k*8+i)); done); montage $f -tile 4x -geometry 640x1387!+0+0 miff:- | convert - -quality ${FQ:-72} -define webp:method=6 $A/open-$k.webp) & [ $((k%3)) = 2 ] && wait; done; wait
du -sh $A
