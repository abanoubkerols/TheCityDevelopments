# The City Developments — Full-Stack (Supabase + Vercel Ready)

مشروع ويب **Full-Stack** متكامل لموقع **ذا سيتي للتطوير العقاري** مبني بهيكل ملفات منفصل تمامًا وجاهز للرفع المجاني **بدون بطاقة بنكية** على **Vercel + Supabase**:

- **Backend:** Node.js + Express (`src/app.js`، `src/controllers/`، `src/routes/`، `src/middleware/`)
- **Database:** **Supabase (PostgreSQL)** مع حفظ دائم للبيانات وتفعيل Row Level Security (`supabase/schema.sql`)
- **Authentication:** JWT + `httpOnly` Cookies + تشفير كلمات المرور باستخدام `bcryptjs` لحماية لوحة الأدمن
- **Frontend:** ملفات HTML / CSS / JS / Assets منفصلة بالكامل داخل `public/`
- **Deployment:** جاهز للعمل مباشرة على **Vercel** (عبر `vercel.json` و`api/index.js`) أو محليًا/Docker (عبر `server.js`)

## خطوات التشغيل المجاني بدون بطاقة بنكية (Supabase + Vercel)

### 1. إنشاء قاعدة البيانات على Supabase (مجاني بدون بطاقة)
1. سجّل حسابًا على [supabase.com](https://supabase.com) وأنشئ مشروعًا جديدًا (**New Project**).
2. افتح **SQL Editor**، انسخ محتوى الملف `supabase/schema.sql` بالكامل ثم اضغط **Run** لإنشاء الجداول.
3. من **Project Settings → API** انسخ:
   - `Project URL` → هو قيمة `SUPABASE_URL`
   - `service_role` secret key → هو قيمة `SUPABASE_SERVICE_ROLE_KEY` (سري على السيرفر فقط، لا تضعه أبدًا في الواجهة الأمامية).

### 2. إدخال البيانات الأولية وحساب الأدمن (Seed)
1. محليًا على جهازك نفّذ:
   ```bash
   npm install
   cp .env.example .env
   ```
2. ضع قيم `SUPABASE_URL` و`SUPABASE_SERVICE_ROLE_KEY` و`ADMIN_PASSWORD` داخل ملف `.env`.
3. نفّذ أمر التغذية مرة واحدة فقط:
   ```bash
   npm run seed
   ```
   سيتم إضافة حساب الأدمن، والمشروعات الثلاثة (`MASA Mall` بتفاصيل أدواره، `Dubai Mall – Badr City`، `Al Nada Mall – El Shorouk`)، وأعضاء الإدارة، والقيم، وإعدادات الموقع مباشرة في Supabase!

### 3. الرفع على Vercel (مجاني بدون بطاقة)
1. ارفع المشروع إلى **GitHub** (ملف `.gitignore` يمنع رفع `.env` و`node_modules`).
2. سجّل على [vercel.com](https://vercel.com) واضغط **Add New → Project** واختر مستودعك.
3. في قسم **Environment Variables** أضف:
   - `NODE_ENV` = `production`
   - `SUPABASE_URL` = رابط مشروعك في Supabase
   - `SUPABASE_SERVICE_ROLE_KEY` = مفتاح `service_role`
   - `JWT_SECRET` = نص عشوائي طويل (32+ حرفًا)
   - `ADMIN_EMAIL` = بريد الأدمن
4. اضغط **Deploy** — وخلال دقيقة ستحصل على رابط HTTPS مجاني دائم:
   - الموقع العام: `https://your-app.vercel.app`
   - لوحة الأدمن: `https://your-app.vercel.app/admin`
   *(سجّل الدخول بالبريد وكلمة المرور التي أدخلتها في `.env` قبل تنفيذ `npm run seed`).*
