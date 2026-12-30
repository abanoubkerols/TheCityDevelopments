const bcrypt = require('bcryptjs');
const { getSupabase } = require('./supabase');
const env = require('../config/env');

async function seedDatabase({ silent = false } = {}) {
  const db = getSupabase();

  // 1. Seed Admin User
  const { data: existingAdmin, error: adminCheckErr } = await db
    .from('users')
    .select('id')
    .eq('email', env.ADMIN_EMAIL)
    .maybeSingle();

  if (adminCheckErr) throw adminCheckErr;

  if (!existingAdmin) {
    const passwordHash = bcrypt.hashSync(env.ADMIN_PASSWORD, 10);
    const { error } = await db.from('users').insert({
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL,
      password_hash: passwordHash,
      role: 'admin'
    });
    if (error) throw error;
    if (!silent) console.log(`Seeded admin account: ${env.ADMIN_EMAIL}`);
  }

  // 2. Seed Projects & Floors
  const { count: projectCount, error: projCountErr } = await db
    .from('projects')
    .select('id', { count: 'exact', head: true });
  if (projCountErr) throw projCountErr;

  if ((projectCount || 0) === 0) {
    const projects = [
      {
        id: 'masa-mall',
        name: 'MASA Mall',
        city: 'مدينة الشروق',
        category: 'تجاري • طبي • إداري',
        status: 'قيد التطوير',
        spotlight: true,
        description: 'مشروع تجاري وإداري وطبي في موقع حيوي بمدينة الشروق بالقرب من شارع جمال عبد الناصر، بإطلالة على حديقة أهل مصر، ويخدم مناطق مثل سكن مصر الشروق وحي البنفسج.',
        highlights_json: ['موقع استراتيجي', 'إطلالة مميزة', 'حركة سكنية قائمة', 'تصميم تجاري مدروس'],
        image: '/assets/masa-mall.jpg',
        land_area: 2500,
        built_ratio: 60,
        plaza_ratio: 40
      },
      {
        id: 'dubai-mall-badr',
        name: 'Dubai Mall – Badr City',
        city: 'مدينة بدر',
        category: 'تجاري',
        status: 'قائم',
        spotlight: false,
        description: 'مشروع تجاري قائم في مدينة بدر يخدم الكثافات السكنية المحيطة ويدعم الأنشطة التجارية اليومية.',
        highlights_json: ['مشروع قائم', 'كثافة سكنية محيطة', 'أنشطة تجارية متنوعة', 'سهولة الوصول'],
        image: '/assets/dubai-mall.jpg',
        land_area: null,
        built_ratio: null,
        plaza_ratio: null
      },
      {
        id: 'al-nada-mall',
        name: 'Al Nada Mall – El Shorouk',
        city: 'مدينة الشروق',
        category: 'تجاري',
        status: 'قائم',
        spotlight: false,
        description: 'مشروع تجاري قائم بمدينة الشروق يضم أنشطة وخدمات متنوعة تخدم سكان المنطقة.',
        highlights_json: ['مشروع قائم', 'أنشطة وخدمات متنوعة', 'قلب مدينة الشروق', 'حركة تشغيل فعلية'],
        image: '/assets/al-nada-mall.jpg',
        land_area: null,
        built_ratio: null,
        plaza_ratio: null
      }
    ];
    const { error: pErr } = await db.from('projects').insert(projects);
    if (pErr) throw pErr;

    const masaFloors = [
      { project_id: 'masa-mall', label: 'الدور الأرضي', label_en: 'Ground Floor', area: 1333, usage: 'محلات تجارية', sort_order: 1 },
      { project_id: 'masa-mall', label: 'الدور الأول', label_en: 'First Floor', area: 998, usage: 'محلات تجارية', sort_order: 2 },
      { project_id: 'masa-mall', label: 'الدور الثاني', label_en: 'Second Floor', area: 1221, usage: 'عيادات طبية', sort_order: 3 },
      { project_id: 'masa-mall', label: 'الدور الثالث', label_en: 'Third Floor', area: 1221, usage: 'عيادات طبية', sort_order: 4 },
      { project_id: 'masa-mall', label: 'الدور الرابع', label_en: 'Fourth Floor', area: 1221, usage: 'مكاتب إدارية', sort_order: 5 }
    ];
    const { error: fErr } = await db.from('project_floors').insert(masaFloors);
    if (fErr) throw fErr;
  }

  // 3. Seed Leaders
  const { count: leaderCount } = await db.from('leaders').select('id', { count: 'exact', head: true });
  if ((leaderCount || 0) === 0) {
    const { error } = await db.from('leaders').insert([
      {
        id: 'leader-1',
        name: 'Mr. Hassan Mostafa',
        initials: 'HM',
        role_en: 'CHAIRMAN',
        role_ar: 'رئيس مجلس الإدارة',
        bio: 'يقود التوجه الاستراتيجي للشركة ويركز على بناء مشروعات ترتكز إلى الالتزام وجودة التنفيذ واختيار الفرص المدروسة.',
        sort_order: 1
      },
      {
        id: 'leader-2',
        name: 'Mr. Hamdy Mohamed Mahmoud',
        initials: 'HH',
        role_en: 'CHIEF EXECUTIVE OFFICER',
        role_ar: 'الرئيس التنفيذي',
        bio: 'يشرف على تحويل الرؤية إلى خطط تنفيذ وتشغيل، وربط احتياجات السوق بمراحل تطوير المشروعات.',
        sort_order: 2
      }
    ]);
    if (error) throw error;
  }

  // 4. Seed Values
  const { count: valueCount } = await db.from('company_values').select('id', { count: 'exact', head: true });
  if ((valueCount || 0) === 0) {
    const { error } = await db.from('company_values').insert([
      { id: 'val-1', title: 'الالتزام', description: 'وضوح في التخطيط ومتابعة التنفيذ.', sort_order: 1 },
      { id: 'val-2', title: 'الموقع', description: 'اختيار مواقع مرتبطة بكثافة وحركة حقيقية.', sort_order: 2 },
      { id: 'val-3', title: 'الجودة', description: 'الاهتمام بالتفاصيل المعمارية والتشغيلية.', sort_order: 3 },
      { id: 'val-4', title: 'القيمة المستدامة', description: 'مشروعات تستهدف الاستمرار بعد التسليم.', sort_order: 4 }
    ]);
    if (error) throw error;
  }

  // 5. Seed Settings
  const defaultSettings = [
    { key: 'brandAr', value: 'ذا سيتي للتطوير العقاري' },
    { key: 'brandEn', value: 'The City Developments' },
    { key: 'heroBadge', value: 'THE CITY DEVELOPMENTS' },
    { key: 'heroTitle', value: 'نبني مشروعات تجارية مصممة للتشغيل.' },
    { key: 'heroSubtitle', value: 'اختيار الموقع، التصميم، جودة التنفيذ، وتجربة التشغيل — عناصر نضعها في قلب كل مشروع.' },
    { key: 'phone1', value: '01042434242' },
    { key: 'phone2', value: '01204666331' },
    { key: 'email', value: 'info@thecitydevelopments.com' },
    { key: 'address', value: '72 رقم 12، قسم أول القاهرة الجديدة' },
    { key: 'whatsapp', value: '201042434242' }
  ];
  const { error: sErr } = await db.from('settings').upsert(defaultSettings, { onConflict: 'key', ignoreDuplicates: true });
  if (sErr) throw sErr;

  if (!silent) console.log('Supabase seed completed successfully.');
}

if (require.main === module) {
  seedDatabase({ silent: false }).catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
  });
}

module.exports = { seedDatabase };
