# ภาพวาดคู่บ่าวสาวประจำธีม

วาดทับท่าของคนจริงจากรูปที่ใช้ฟรีได้ จึงไม่แข็งแบบตุ๊กตา ใบหน้าวาดใหม่ทั้งหมด ไม่เหมือนคนในรูป รูปต้นทางไม่เก็บใน repo

1. โหลดรูปจาก Pexels ลง `hi/<รหัส>.jpg` (รหัสอยู่ใน `THEME` ของ `ill.py` เปิดดูที่ pexels.com/photo/<รหัส>)
2. วางโมเดลแยกส่วนลง `m/`: `BiRefNet-portrait-epoch_150.onnx` (หน้า releases ของ danielgatis/rembg) และ `mc.tflite` (MediaPipe selfie_multiclass_256x256)
3. `python seg.py <รหัส>` ตัดคนออกจากพื้นหลัง แยกผม ผิว เสื้อผ้า ทำทีละรูป รูปละราว 20 วินาที ใช้แรม 10 GB
4. `python ill.py <ธีม>` ลงสี ได้ `il/<ธีม>.png` แล้วย่อเป็น webp สูง 1040 วางที่ `frontend/public/studio/assets/<ธีม>/paint.webp`

`cfg.py` เก็บขอบชิ้นเสื้อผ้า ตำแหน่งตาและปาก เป็นเปอร์เซ็นต์ของภาพที่ตัดแล้ว · สีของแต่ละธีมอยู่ใน `THEME`
ขนาดและจุดยืนบนการ์ดคือ `--dh` `--db` ใน `mood.css` · ใช้แพ็กเกจ numpy scipy opencv-python onnxruntime ai-edge-litert

ตุ๊กตา 3D ยังอยู่ครบ (`doll.js` `assets/dolls` `couple.webp`) ถ้าจะกลับไปเป็นค่าเริ่มต้น แก้ `posed` กับ `drawn` ใน `script.js`
