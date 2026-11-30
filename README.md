# INTELIOSIUS + หลังบ้าน (Cloudflare Pages + D1 + R2)

โครงสร้าง
- public/        หน้าเว็บ (index.html) และหน้าหลังบ้าน (admin/index.html)
- functions/     โค้ดหลังบ้าน (Pages Functions)
- schema.sql     ตารางฐานข้อมูล D1

ขั้นตอนตั้งค่า (ทำครั้งเดียว)
1. อัปโหลดทั้งโปรเจกต์ขึ้น GitHub โดยคงโฟลเดอร์ public และ functions ไว้
2. Cloudflare > Storage & Databases > D1 > Create database ชื่อ inteliosius
   เปิดแท็บ Console แล้ววางเนื้อหา schema.sql ลงไปกด Execute
3. Storage & Databases > R2 > Create bucket ชื่อ inteliosius (ต้องผูกบัตรกับบัญชี มีโควตาฟรี)
4. Workers & Pages > Create > Pages > Connect to Git เลือก repo
   Build command: เว้นว่าง / Build output directory: public
5. โปรเจกต์ > Settings > Bindings เพิ่ม
   - D1 database: ชื่อตัวแปร DB เลือกฐานข้อมูล inteliosius
   - R2 bucket: ชื่อตัวแปร BUCKET เลือก bucket inteliosius
6. Settings > Variables and secrets เพิ่มแบบ Secret
   - ADMIN_PASSWORD  รหัสผ่านเข้าหลังบ้าน
   - SESSION_SECRET  ข้อความสุ่มยาว ๆ อย่างน้อย 32 ตัว
7. Deployments > Retry deployment (ตัวแปรและ binding มีผลกับ deploy ใหม่เท่านั้น)
8. เปิด https://ชื่อโปรเจกต์.pages.dev/admin

วิธีใช้งานประจำ
สร้างเรื่อง > ใส่ปก > ลงตอน (เลือกรูปหน้าทั้งหมดแล้วกดอัปโหลด ระบบแปลงเป็น WebP ให้เอง)
