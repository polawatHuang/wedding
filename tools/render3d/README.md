# สคริปต์สร้างภาพ 3D

เก็บไว้เผื่อต้องแก้ท่า สี หรือของตกแต่ง เว็บใช้เฉพาะไฟล์ `.webp` ที่สร้างเสร็จแล้ว ไม่ได้เรียกสคริปต์เหล่านี้

- ใช้ Python กับแพ็กเกจ `bpy` 5.2, `numpy`, `pillow` รันจากในโฟลเดอร์นี้ ภาพออกที่ `out/f/lo` (บัวหลวง) และ `out/f/ni` (คืนดาว) ต้องสร้างโฟลเดอร์ก่อน
- ตัวคนใช้ข้อมูลหุ่นจากแพ็กเกจ npm `ara3d-data` 1.4.0 (CC0) แตกไว้ที่ `out/pk/a3/`
- บัวหลวง: `lopen.py` ฉากเปิด · `lhero.py` ฉากหลัก · `thai.py` คู่บ่าวสาว · `lparts.py <ชิ้น>` ของตกแต่ง · `ltable.py`
- คืนดาว: `nhero.py` · `ncouple.py` · `nparts.py <ชิ้น>` · `ntable.py`
- `pack.sh lotus|night` รวมภาพเป็น `.webp` ต้องมี ImageMagick · `og.js` ภาพพรีวิวใน LINE
- ย้ายมาจากเครื่องที่ใช้เรนเดอร์และแก้พาธแล้ว ยังไม่ได้รันซ้ำจากโฟลเดอร์นี้
- ประตูสู่ฟ้า วิลล่า วังทอง: `skyt.py` `villat.py` `palt.py` (`hero` `env` `film 0-64`) · `xparts.py <ธีม> <ชิ้น>` · `xtable.py <ธีม>` · `lay.py villa|palace 0-12` · `pack2.sh <ธีม>` · `couples.js` อบภาพคู่บ่าวสาว
- ไร่องุ่น ชายฝั่ง สวนหมอก งานวัด: ฉากหลัก `vinet.py` `coastt.py` `forestt.py` `fairt.py` (`hero`) · `kparts.py <ธีม> <ชิ้น>` · `filmk.py <ธีม> env|0-64` ประกอบฉากเปิดจากชิ้นที่เรนเดอร์แล้ว · `xtable.py <ธีม>` · `pose4.py` ท่าคู่บ่าวสาว · `lay.py <ธีม> 0-12` · `pack3.sh <ธีม>` · `open_q.py coast 45` อัดฉากเปิดใหม่ถ้าไฟล์หนักเกิน
- ทะยานสู่ดวงจันทร์: `spacet.py <ชิ้น> [low]` (`hero` `pad` `dome` `rocket` …) · `moonmap.py` ผิวดวงจันทร์ · `films.py env` และ `films.py 0-64` หนังปล่อยจรวด · `lay.py space 0-12` ชุดนักบิน (`astro.py`) หมวกแก้วแยกเป็นชั้น `j` · `xtable.py space`
- สวนสัตว์ในฝัน: `zooa.py <สัตว์>` ปั้นและขยับสัตว์ 8 ชนิด · `zoot.py hero|env|film 0-64|<ชิ้น> [low]` ฉากเดียวใช้ทั้งหน้าซอง หนัง และภาพจบ · `zoot.py walk 0-4` ท่าเดินของขบวน · `zoot.py feed` ช้างกินผลไม้ (พิมพ์ตำแหน่งปลายงวงไว้ใส่ `TIP` ใน worlds2.js) · `lay.py zoo 0-12` · `xtable.py zoo`
- ตราประทับสีคราม อาร์ตเดโคยามค่ำ จดหมายกำมะหยี่: `p3.sh` เรียก `p3.py` (ช่อดอกไม้ ตราครั่ง โบว์) · `p3art.py` ลายเส้นและกระดาษฉีก · `p3photo.py` ครอปและย้อมรูปถ่ายใน `src/` · `p3pack.py` ย่อเป็น webp · `p3cover.js` ภาพหน้าซอง
- ภาพใบเล็กของหน้าแรก: `small.sh [ธีม]` รันหลังแก้ `palms.webp` ทุกครั้ง
- ตุ๊กตาแต่งได้: `couple.py` คู่บ่าวสาวธีมกุหลาบ · `lay.py rose|lotus|night 0-51` เรนเดอร์แยกชั้น (ตัว แผนที่สี ผมทีละทรง) ลง `out/f/lay` · `dollpack.py rose lotus night` รวมเป็น `assets/dolls/` และเขียน `doll-map.js`
- เพิ่มทรงผม: เพิ่มชื่อใน `GH`/`FH` ของ `lay.py`, จำนวนใน `dollpack.py`, `HAIR` ใน `doll.js`, ชื่อไทยใน `edit.js` และ enum ใน `backend/src/services/draft.js` ให้ลำดับตรงกัน
- ภาพหน้าขาย: `shots.js [ธีม]` ถ่ายการ์ดจริงลง `public/shots` · `home.js` ภาพแชร์ `home.jpg` ใช้ภาพจาก `shots.js` (เพิ่มไฟล์แล้วต้องเปิดเว็บใหม่ก่อนรัน `home.js`)

- สวนซุ้มโค้ง มุกกุหลาบ ใบไม้ร่วง: `p6art.js` ลายเส้นและซุ้ม · `p6photo.py` รูปถ่าย · `p6pack.py` ย่อและย้อมชิ้นสามมิติ · `p6still.js` ภาพหน้าซองกับภาพใบเล็ก · กระดาษของ autumn ต่อกันเนียนด้วย `convert paper.webp ( +clone -flip ) -append`
- คู่บ่าวสาวแบบภาพวาด 2D (`assets/<ธีม>/paint.webp`): ดู `tools/paint/README.md` เป็นตัวเลือกในปุ่ม คู่รัก ค่าเริ่มต้นคือตุ๊กตา 3D
- หนังหน้าแรก: `film.js <ธีม> 8.4 14` ถ่ายการ์ดจริงแบบช้า แล้ว `cut.sh` ตัดเป็น `public/film` รันเมื่อเปลี่ยนธีมใน `components/Reel.jsx` หรือแก้จอแรกของธีมที่โชว์อยู่ (`rose` ใช้ในเรื่องของป้าสมศรี ไม่ต้องถ่ายใหม่)

## ชุดผ้าจริง 10 ธีม (`candela keepsake satin bordeaux blush crystal lace lily aisle cocoa`)
- `p16mat.py` ผ้า ม่าน โบว์ โคม เทียน · `p16tulle.py` ผ้าโปร่ง · `p15cloth.py` `p15lace.py` `p15flora.py` `p15photo.py` ตัวช่วยผ้า ลูกไม้ ดอกไม้ และรูปถ่าย
- ภาพนิ่งของฉากเปิด: `node gatecover.js http://localhost:3000 <ธีม ...>` ภาพปก: `p9cover.js` แล้ว `small.sh` จากนั้น `og.js` `shots.js` `hints.js`
