# INTELIOSIUS + หลังบ้าน (Cloudflare Pages + D1 + KV)

โครงสร้าง
- public/        หน้าเว็บ (index.html) และหน้าหลังบ้าน (admin/index.html)
- functions/     โค้ดหลังบ้าน (Pages Functions)
- schema.sql     ตารางฐานข้อมูล D1

ขั้นตอนตั้งค่า (ทำครั้งเดียว)
1. อัปโหลดทั้งโปรเจกต์ขึ้น GitHub โดยคงโฟลเดอร์ public และ functions ไว้
2. Cloudflare > Storage & Databases > D1 > Create database ชื่อ inteliosius
   เปิดแท็บ Console แล้ววางเนื้อหาข้างในไฟล์ schema.sql (ไม่ใช่ชื่อไฟล์) กด Execute
3. Storage & Databases > KV > Create namespace ชื่อ inteliosius-files (ไม่ต้องผูกบัตร)
4. Workers & Pages > Create > Pages > Connect to Git เลือก repo
   Build command: เว้นว่าง / Build output directory: public
5. โปรเจกต์ > Settings > Bindings เพิ่ม
   - D1 database: ชื่อตัวแปร DB เลือกฐานข้อมูล inteliosius
   - KV namespace: ชื่อตัวแปร FILES เลือก inteliosius-files
6. Settings > Variables and secrets เพิ่มแบบ Secret
   - ADMIN_PASSWORD  รหัสผ่านเข้าหลังบ้าน
   - SESSION_SECRET  ข้อความสุ่มยาว ๆ อย่างน้อย 32 ตัว
7. Deployments > Retry deployment (ตัวแปรและ binding มีผลกับ deploy ใหม่เท่านั้น)
8. เปิด https://ชื่อโปรเจกต์.pages.dev/admin

วิธีใช้งานประจำ
สร้างเรื่อง > ใส่ปก > ลงตอน (เลือกรูปหน้าทั้งหมดแล้วกดอัปโหลด ระบบแปลงเป็น WebP ให้เอง)

ข้อจำกัดของ KV แพลนฟรี (เช็กตัวเลขล่าสุดในหน้าราคาของ Cloudflare)
- เขียนได้ประมาณ 1,000 ครั้งต่อวัน (1 หน้า = 1 ครั้ง, รวมการลบด้วย)
- อ่านได้ประมาณ 100,000 ครั้งต่อวัน (เว็บใช้แคชช่วยลดการอ่านซ้ำ)
- พื้นที่เก็บรวมประมาณ 1 GB

การสลับชิ้นภาพ (กันเซฟรูปตรง ๆ)
- ตอนอัปโหลด หน้าหลังบ้านจะตัดรูปหน้าเป็นชิ้น 64x64 แล้วสลับที่ตามเลขสุ่มของหน้านั้น (seed ไม่ซ้ำกันในแต่ละหน้า) ก่อนแปลงเป็น WebP
- ไฟล์ที่เก็บใน KV และที่เบราว์เซอร์โหลดจึงเป็นภาพสลับชิ้น หน้าอ่านประกอบกลับบน canvas (ชั้นภาพกับชั้นตัวหนังสือใช้ seed เดียวกันของหน้านั้น)
- ยังเป็น 1 หน้า = 1 ไฟล์ = 1 ครั้งเขียน KV เหมือนเดิม
- ปกไม่สลับ
- ตอนที่อัปโหลดไว้ก่อนใช้เวอร์ชันนี้จะแสดงเป็นภาพสลับชิ้น ต้องลบแล้วอัปโหลดตอนนั้นใหม่
- เป็นแค่การกันเซฟแบบง่าย ๆ ใครที่แคปหน้าจอหรือรันสคริปต์ประกอบภาพเองก็ยังได้ภาพอยู่
