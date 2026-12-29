# ส่งความสุข 2027

เว็บสร้างการ์ดปีใหม่ส่วนตัวด้วย React และ Next.js ผู้ส่งเขียนคำอวยพร แนบรูปหนึ่งรูป เลือกวิธีเปิด และตั้งเวลา จากนั้นส่งลิงก์ให้คนสำคัญ ผู้รับเห็นเพียงเวลานับถอยหลังจนถึงเวลาเปิด

ตัวอักษรไทยใช้ Anuphan สำหรับข้อความและ Maitree สำหรับหัวข้อ ทั้งคู่ self-host ในแอปและเผยแพร่ภายใต้ SIL Open Font License.

## เริ่มใช้งานในเครื่อง

1. สร้าง Supabase project และรัน [`supabase/schema.sql`](supabase/schema.sql) ใน SQL Editor
2. คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ค่าจาก Supabase กับ secret ใหม่ที่สร้างไว้สำหรับแอป
3. ติดตั้งและเปิดเว็บ:

   ```bash
   npm install
   npm run dev
   ```

4. เปิด `http://localhost:3000`

สร้าง secret สำหรับเข้ารหัสและจำกัดการสร้างการ์ดด้วยคำสั่ง `openssl rand -base64 32` สองครั้งแยกกัน เก็บค่าทั้งคู่ใน secret manager ของ deployment ด้วย

## ตั้งค่า Supabase

SQL จะสร้างตาราง `greetings`, private Storage bucket `greeting-photos` และ rate limit สำหรับการสร้างการ์ด ตารางและ bucket ไม่มีสิทธิ์อ่านจาก anon หรือ authenticated client; เฉพาะ Next.js server ที่มี `SUPABASE_SERVICE_ROLE_KEY` จึงเข้าถึงได้ รูปถูกเข้ารหัสก่อนส่งไปเก็บใน private bucket และ server จะถอดรหัสรูปให้หลังถึงเวลาเปิดเท่านั้น

ข้อความ ชื่อผู้ส่ง และชื่อผู้รับถูกเข้ารหัส AES-256-GCM ก่อนบันทึกลงฐานข้อมูล ลิงก์ใช้ random token 256 บิต และฐานข้อมูลเก็บเฉพาะ SHA-256 hash ของ token เวลาเปิดตรวจบน server ทุกครั้ง

## Deploy บน Vercel

Import repository นี้ใน Vercel แล้วตั้ง Environment Variables สำหรับ Production, Preview และ Development ตามที่ต้องการ:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` — server-only; ห้ามตั้ง prefix `NEXT_PUBLIC_`
- `MESSAGE_ENCRYPTION_KEY`
- `RATE_LIMIT_SECRET`
- `NEXT_PUBLIC_SITE_URL` — URL ของ deployment หลัก เช่น `https://your-domain.example`
- `ADMIN_DASHBOARD_PASSWORD` — รหัสเฉพาะสำหรับ `/admin`; ใช้รหัสสุ่มยาวที่ไม่ซ้ำกับบริการอื่น ห้าม commit ค่าจริง

เมื่อเปิด Git integration ใน Vercel แล้ว push ไป branch ที่เลือกจะเริ่ม deployment อัตโนมัติ อย่าใส่ค่า secret ใน GitHub Actions, source code หรือไฟล์ `.env.example` ที่มีค่าจริง

## ภาษาและแผงควบคุมแอดมิน

ผู้ใช้เลือกภาษาไทยหรืออังกฤษได้จากปุ่มมุมขวาบน ภาษาที่เลือกจะจำไว้บนอุปกรณ์ และภาษาของการ์ดจะถูกเก็บไว้ภายใน payload ที่เข้ารหัส เพื่อให้ผู้รับเห็นหน้ารอเปิด ซอง พลุ และป้ายกำกับในการ์ดเป็นภาษาเดียวกัน

ตั้ง `ADMIN_DASHBOARD_PASSWORD` ใน `.env.local` สำหรับเครื่องนักพัฒนา และใน Vercel Project Settings → Environment Variables สำหรับ deployment จากนั้นเปิด `/admin` แผงควบคุมแสดงจำนวนการ์ด สถานะเวลาเปิด จำนวนการ์ดที่แนบรูป รูปแบบเปิด และแนวโน้มรายวัน โดยไม่แสดงข้อความ ชื่อ หรือรูปส่วนตัว ไม่มีระบบบัญชีผู้ใช้ ดังนั้นจำนวนการ์ดไม่ใช่จำนวนคนที่ไม่ซ้ำกัน

## ข้อมูลส่วนตัวและข้อจำกัด

- ภาพที่รับได้หนึ่งรูป: JPG, PNG หรือ WebP ขนาดสูงสุด 3 MB
- การ์ดหนึ่งใบเปิดผ่านลิงก์ลับได้โดยผู้ที่มีลิงก์; อย่าโพสต์ลิงก์ในที่สาธารณะ
- ลิงก์เป็นสิทธิ์เข้าถึงการ์ด ไม่มีระบบเพิกถอนหรือหน้าเจ้าของสำหรับลบการ์ดในรุ่นนี้
- ตั้งเวลาตาม timezone ของอุปกรณ์ผู้สร้าง แล้วบันทึกเป็น UTC
- เปิด RLS และไม่มี policy สำหรับผู้ใช้สาธารณะ; server routes เป็นทางเข้าข้อมูลเพียงทางเดียว

## License

เผยแพร่ภายใต้ MIT License ของ Zumo_1547 ดูรายละเอียดใน [`LICENSE`](LICENSE).

ดูแนวทางรักษาความปลอดภัยที่ [`SECURITY.md`](SECURITY.md) และรายละเอียดข้อมูลที่จัดเก็บใน [`PRIVACY.md`](PRIVACY.md).
