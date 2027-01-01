<p align="center">
<img src="public/assets/logo.jpg" alt="The City Developments Logo" width="140" />
</p>

<h1 align="center">The City Developments | ذا سيتي للتطوير العقاري</h1>

<p align="center">
منصة ويب متكاملة (Full-Stack) لعرض مشروعات <strong>ذا سيتي للتطوير العقاري</strong>، مزوّدة بلوحة تحكم إدارية (Admin CMS) محمية بنظام مصادقة <strong>JWT</strong> وقاعدة بيانات سحابية <strong>Supabase (PostgreSQL)</strong>، وجاهزة للنشر المجاني على <strong>Vercel</strong>.
</p>

<p align="center">
<img src="https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white" alt="Node.js" />
<img src="https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white" alt="Express" />
<img src="https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white" alt="Supabase" />
<img src="https://img.shields.io/badge/Auth-JWT%20%2B%20bcryptjs-C5A059" alt="Auth" />
<img src="https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white" alt="Vercel" />
</p>

## ✨ أبرز المميزات

### 🌐 الموقع العام (Public Website)

* **هوية بصرية فاخرة** متجاوبة مع جميع الشاشات (Desktop / Tablet / Mobile) بدعم كامل للغة العربية (`RTL`).

* **صفحات وأقسام متكاملة:** الرئيسية، عن الشركة، المشروعات، مفهوم الاستثمار، الإدارة، وتواصل معنا.

* **استعراض متقدم للمشروعات:** بحث وفلاتر حسب المدينة والحالة، ونافذة تفاصيل غنية تعرض الموقع والمعالم، أنواع الوحدات، السعر المبدئي، أنظمة السداد، موعد الاستلام، المميزات، وتوزيع الأدوار برسم بياني تفاعلي (`Chart.js`).

* **نموذج تواصل فعّال:** يحفظ استفسارات العملاء مباشرة في قاعدة البيانات.

### 🔐 لوحة التحكم الإدارية (`/admin`)

* **حماية كاملة (Authentication):** تسجيل دخول آمن عبر `JWT` محفوظ داخل `httpOnly Cookie` مع تشفير كلمات المرور باستخدام `bcryptjs`.

* **إدارة حساب الأدمن:** إمكانية تعديل **الاسم، البريد الإلكتروني، وكلمة المرور** مباشرة من تبويب الإعدادات مع تأكيد كلمة المرور الحالية وتجديد الجلسة تلقائيًا.

* **إدارة المشروعات (CRUD كامل):** إضافة، تعديل، وحذف المشروعات، تعيين المشروع المميز (**Spotlight**)، **اختيار صورة المشروع مباشرة من الجهاز** مع ضغط تلقائي قبل الحفظ، وإضافة/حذف **توزيع الأدوار والمساحات** ديناميكيًا.

* **إدارة الاستفسارات:** عرض رسائل العملاء مع **رقم الهاتف والبريد الإلكتروني** كرابط مباشر `mailto:` وتحديث حالة المتابعة (`جديد` / `تم التواصل` / `مغلق`).

* **إدارة القيادة والقيم وإعدادات الموقع:** تعديل نصوص الواجهة، بيانات التواصل، وأعضاء الإدارة وقيم الشركة، بالإضافة إلى تحميل نسخة احتياطية كاملة بصيغة `JSON`.

* **إحصائيات بصرية:** لوحة نظرة عامة مع رسوم بيانية لتوزيع المشروعات حسب المدينة وحالة الاستفسارات.

## 🛠️ التقنيات المستخدمة

| الطبقة | التقنيات | 
| ----- | ----- | 
| **Backend** | Node.js (18+), Express 4, Helmet, CORS, Cookie-Parser | 
| **Database** | Supabase (PostgreSQL) مع تفعيل Row Level Security (RLS) | 
| **Security & Auth** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `httpOnly` Cookies | 
| **Frontend** | HTML5, CSS3, Vanilla JS, Tailwind CSS (CDN), Lucide Icons, Chart.js | 
| **Deployment** | Vercel Serverless Functions (`api/index.js` + `vercel.json`) | 

## 📁 هيكل المشروع

المشروع مصمّم بفصل واضح بين الطبقات لتسهيل الصيانة والتطوير:

```
the-city-developments-fullstack/
├── api/
│   └── index.js                # نقطة تشغيل Vercel Serverless Function
├── server.js                   # نقطة التشغيل المحلية (Local Node Server)
├── vercel.json                 # إعدادات توجيه المسارات على Vercel
├── package.json                # الاعتماديات وأوامر التشغيل
├── .env.example                # نموذج متغيرات البيئة المطلوبة
├── supabase/
│   ├── schema.sql              # مخطط الجداول الكامل + RLS + صلاحيات service_role
│   └── migration_v2.sql        # ترقية الجداول الحالية بحقول المشروعات الإضافية
├── src/
│   ├── app.js                  # إعداد تطبيق Express وربط المسارات والملفات الثابتة
│   ├── config/
│   │   └── env.js              # تحميل متغيرات البيئة
│   ├── db/
│   │   ├── supabase.js         # إنشاء ومشاركة عميل Supabase
│   │   └── seed.js             # إدخال البيانات الأولية وحساب الأدمن
│   ├── middleware/
│   │   ├── auth.js             # التحقق من JWT وحماية مسارات الأدمن
│   │   └── errorHandler.js     # معالجة الأخطاء الموحدة
│   ├── controllers/            # طبقة منطق الأعمال (Business Logic)
│   │   ├── authController.js
│   │   ├── projectsController.js
│   │   ├── leadersController.js
│   │   ├── valuesController.js
│   │   ├── inquiriesController.js
│   │   └── settingsController.js
│   └── routes/                 # طبقة مسارات REST API
│       ├── authRoutes.js
│       ├── projectRoutes.js
│       ├── leaderRoutes.js
│       ├── valueRoutes.js
│       ├── inquiryRoutes.js
│       └── settingRoutes.js
└── public/
    ├── index.html              # الموقع العام
    ├── admin.html              # لوحة التحكم الإدارية (صفحة الدخول + الداشبورد)
    ├── css/
    │   ├── styles.css          # تصميم الموقع العام والهوية البصرية
    │   └── admin.css           # تصميم لوحة التحكم
    ├── js/
    │   ├── api.js              # طبقة الاتصال الموحّدة مع REST API
    │   ├── public.js           # منطق الموقع العام
    │   └── admin.js            # منطق لوحة التحكم (CRUD + رفع الصور + الإحصائيات)
    └── assets/                 # الشعار والأيقونات (favicons) وصور المشروعات

```

## 🚀 التشغيل محليًا

### 1. استنساخ المشروع وتثبيت الاعتماديات

```
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
npm install

```

### 2. إعداد قاعدة بيانات Supabase

1. أنشئ مشروعًا جديدًا على [supabase.com](https://www.google.com/search?q=https%3A%2F%2Fsupabase.com).

2. افتح **SQL Editor** وشغّل محتوى ملف `supabase/schema.sql` لإنشاء الجداول وتفعيل الأمان والصلاحيات.

3. من **Project Settings → API** احصل على:

   * `Project URL` ← تضعه في `SUPABASE_URL`

   * `service_role` *(Secret Key)* ← تضعه في `SUPABASE_SERVICE_ROLE_KEY`

### 3. ضبط متغيرات البيئة

```
cp .env.example .env

```

عدّل القيم داخل `.env`:

```
PORT=3000
NODE_ENV=development
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_SECRET_KEY
JWT_SECRET=your-long-random-secret-key
ADMIN_EMAIL=admin@thecitydevelopments.com
ADMIN_PASSWORD=YourStrongPassword
ADMIN_NAME=مدير النظام

```

### 4. تغذية البيانات الأولية وتشغيل السيرفر

```
npm run seed
npm start

```

* **الموقع العام:** `http://localhost:3000`

* **لوحة الأدمن:** `http://localhost:3000/admin`

> **ملاحظة أمنية:** استخدم مفتاح `service_role` فقط داخل متغيرات البيئة على السيرفر، ولا تضعه أبدًا في كود الواجهة الأمامية أو ترفع ملف `.env` إلى GitHub.

## ☁️ النشر على Vercel

1. ارفع المشروع إلى **GitHub** (ملف `.gitignore` يمنع رفع `node_modules/` و`.env`).

2. سجّل الدخول على [vercel.com](https://www.google.com/search?q=https%3A%2F%2Fvercel.com) واضغط **Add New → Project** ثم اختر المستودع.

3. أضف متغيرات البيئة التالية داخل **Environment Variables**:

   * `NODE_ENV` = `production`

   * `SUPABASE_URL`

   * `SUPABASE_SERVICE_ROLE_KEY`

   * `JWT_SECRET`

   * `ADMIN_EMAIL`

4. اضغط **Deploy**؛ سيقوم `vercel.json` بتوجيه `/api/*` إلى `api/index.js` وتقديم صفحات `public/` مباشرة.

## 📡 ملخص مسارات الـ API

| المسار | الطريقة | الصلاحية | الوصف | 
| ----- | ----- | ----- | ----- | 
| `/api/health` | `GET` | عام | فحص حالة الخادم | 
| `/api/auth/login` | `POST` | عام | تسجيل دخول الأدمن | 
| `/api/auth/logout` | `POST` | عام | تسجيل الخروج | 
| `/api/auth/me` | `GET` | محمي | جلب بيانات الأدمن الحالي | 
| `/api/auth/account` | `PUT` | محمي | تعديل الاسم والبريد وكلمة المرور | 
| `/api/projects` | `GET` | عام | عرض المشروعات مع فلاتر البحث | 
| `/api/projects/:id` | `GET` | عام | تفاصيل مشروع محدد مع أدواره | 
| `/api/projects` | `POST` | محمي | إضافة مشروع جديد وأدواره | 
| `/api/projects/:id` | `PUT` / `DELETE` | محمي | تعديل أو حذف مشروع | 
| `/api/projects/:id/spotlight` | `PATCH` | محمي | تعيين المشروع المميز | 
| `/api/inquiries` | `POST` | عام | إرسال استفسار عميل | 
| `/api/inquiries` | `GET` | محمي | عرض جميع الاستفسارات | 
| `/api/inquiries/:id/status` | `PATCH` | محمي | تحديث حالة الاستفسار | 
| `/api/inquiries/:id` | `DELETE` | محمي | حذف استفسار | 
| `/api/leaders` | `GET` / `POST` / `PUT` / `DELETE` | `GET` عام / الباقي محمي | إدارة أعضاء القيادة | 
| `/api/values` | `GET` / `POST` / `PUT` / `DELETE` | `GET` عام / الباقي محمي | إدارة قيم الشركة | 
| `/api/settings` | `GET` / `PUT` | `GET` عام / `PUT` محمي | إعدادات الموقع | 
| `/api/settings/backup` | `GET` | محمي | تنزيل نسخة احتياطية JSON | 

## 📄 الترخيص

هذا المشروع مطوّر خصيصًا لعرض وإدارة موقع **The City Developments | ذا سيتي للتطوير العقاري**.