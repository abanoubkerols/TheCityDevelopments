/**
 * Public Website Logic — fetches live persisted data from Backend API
 */
const PublicApp = (() => {
  let state = {
    settings: {},
    projects: [],
    leaders: [],
    values: []
  };
  let currentView = 'home';
  let filterCity = 'all';
  let filterStatus = 'all';
  let searchQuery = '';
  let modalChart = null;

  const approach = [
    { num: '01', title: 'الموقع', desc: 'اختيار مناطق ذات كثافة وحركة.', icon: 'map-pin' },
    { num: '02', title: 'التصميم', desc: 'واجهات ومساحات قابلة للتشغيل.', icon: 'compass' },
    { num: '03', title: 'التنفيذ', desc: 'تركيز على الجودة والمتابعة.', icon: 'hard-hat' },
    { num: '04', title: 'التشغيل', desc: 'رؤية تضع الحركة التجارية في الاعتبار.', icon: 'activity' }
  ];

  const journey = [
    { num: '01', title: 'اختيار الموقع', desc: 'تحليل الكثافة السكنية والمحاور الحيوية.' },
    { num: '02', title: 'دراسة الأنشطة', desc: 'تحديد المزيج التجاري والطبي والإداري المناسب.' },
    { num: '03', title: 'التصميم', desc: 'تخطيط الواجهات ومسارات الحركة والخدمات.' },
    { num: '04', title: 'التنفيذ', desc: 'متابعة الجودة والالتزام بالمواصفات المعمارية.' },
    { num: '05', title: 'التشغيل', desc: 'تهيئة المشروع لحركة تجارية مستدامة.' }
  ];

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg, type = 'success') {
    const c = document.getElementById('toast-container');
    const cls = type === 'error' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white';
    const el = document.createElement('div');
    el.className = `pointer-events-auto px-4 py-3 rounded-xl shadow-xl text-sm font-semibold fade-in ${cls}`;
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function statusBadge(status) {
    if (status === 'قائم') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (status === 'قيد التطوير') return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  }

  function toggleMobileMenu(force) {
    const m = document.getElementById('mobile-menu');
    if (typeof force === 'boolean') m.classList.toggle('hidden', !force);
    else m.classList.toggle('hidden');
  }

  function updateFooter() {
    const s = state.settings;
    const list = document.getElementById('footer-contact-list');
    if (list) {
      list.innerHTML = `
        <li class="flex items-center gap-2.5"><i data-lucide="phone" class="w-4 h-4 text-gold"></i><span class="font-en" dir="ltr">${esc(s.phone1)}</span></li>
        <li class="flex items-center gap-2.5"><i data-lucide="phone" class="w-4 h-4 text-gold"></i><span class="font-en" dir="ltr">${esc(s.phone2)}</span></li>
        <li class="flex items-center gap-2.5"><i data-lucide="mail" class="w-4 h-4 text-gold"></i><span class="font-en break-all">${esc(s.email)}</span></li>
        <li class="flex items-start gap-2.5"><i data-lucide="map-pin" class="w-4 h-4 text-gold mt-0.5"></i><span>${esc(s.address)}</span></li>
      `;
    }
    const waUrl = `https://wa.me/${esc((s.whatsapp || '').replace(/\D/g, ''))}`;
    const fwa = document.getElementById('footer-whatsapp');
    const flwa = document.getElementById('floating-whatsapp');
    if (fwa) fwa.href = waUrl;
    if (flwa) flwa.href = waUrl;
  }

  function renderProjectCard(p) {
    return `
      <article class="bg-white rounded-3xl overflow-hidden border border-sandDark card-lift flex flex-col">
        <div class="relative h-56 overflow-hidden bg-slate-900">
          <img src="${esc(p.image || '/assets/hero.jpg')}" alt="${esc(p.name)}" class="w-full h-full object-cover transition duration-500 hover:scale-105" />
          <div class="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent"></div>
          <div class="absolute top-4 right-4 flex items-center gap-2">
            <span class="px-3 py-1 rounded-full text-xs font-bold border ${statusBadge(p.status)}">${esc(p.status)}</span>
            ${p.spotlight ? `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-gold text-obsidian">مميز</span>` : ''}
          </div>
          <div class="absolute bottom-4 right-4 text-white">
            <span class="inline-flex items-center gap-1.5 text-xs font-semibold bg-obsidian/65 px-3 py-1 rounded-full">
              <i data-lucide="map-pin" class="w-3.5 h-3.5 text-gold"></i>${esc(p.city)}
            </span>
          </div>
        </div>
        <div class="p-6 flex-1 flex flex-col">
          <div class="text-xs font-semibold text-gold-dark mb-1.5">${esc(p.category)}</div>
          <h3 class="text-xl font-bold text-obsidian font-en mb-2.5">${esc(p.name)}</h3>
          <p class="text-sm text-slate-600 leading-relaxed mb-5 flex-1">${esc(p.description)}</p>
          <div class="pt-4 border-t border-sandDark flex items-center justify-between">
            <button type="button" onclick="PublicApp.openProjectModal('${esc(p.id)}')" class="inline-flex items-center gap-2 text-sm font-bold text-obsidian hover:text-gold-dark transition">
              <span>استكشف المشروع</span>
              <i data-lucide="arrow-left" class="w-4 h-4"></i>
            </button>
            ${p.landArea ? `<span class="text-xs font-semibold text-slate-500 font-en">${Number(p.landArea).toLocaleString()} m²</span>` : ''}
          </div>
        </div>
      </article>
    `;
  }

  function renderHome() {
    const s = state.settings;
    const cities = [...new Set(state.projects.map(p => p.city).filter(Boolean))];
    const spotlight = state.projects.find(p => p.spotlight) || state.projects[0];

    return `
      <section class="relative min-h-[82vh] flex items-center overflow-hidden bg-obsidian text-white">
        <img src="/assets/hero.jpg" alt="The City Developments" class="absolute inset-0 w-full h-full object-cover" />
        <div class="absolute inset-0 hero-overlay"></div>
        <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div class="max-w-3xl">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-dark text-gold text-xs font-bold tracking-widest font-en mb-6">
              <span class="w-2 h-2 rounded-full bg-gold"></span>${esc(s.heroBadge || 'THE CITY DEVELOPMENTS')}
            </div>
            <h1 class="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.2] mb-6">${esc(s.heroTitle)}</h1>
            <p class="text-base sm:text-xl text-slate-200 leading-relaxed max-w-2xl mb-10">${esc(s.heroSubtitle)}</p>
            <div class="flex flex-wrap gap-4 mb-14">
              <button type="button" onclick="PublicApp.navigate('projects')" class="px-7 py-3.5 rounded-xl gold-gradient text-obsidian font-bold text-sm sm:text-base shadow-lg">اكتشف مشروعاتنا</button>
              <button type="button" onclick="PublicApp.navigate('contact')" class="px-7 py-3.5 rounded-xl border border-white/25 bg-white/5 text-white font-bold text-sm sm:text-base hover:bg-white/15">تواصل مع فريقنا</button>
            </div>
            <div class="grid grid-cols-3 gap-4 max-w-xl">
              <div class="glass-dark rounded-2xl p-4 sm:p-5">
                <div class="text-2xl sm:text-3xl font-extrabold text-gold font-en">${state.projects.length}</div>
                <div class="text-xs sm:text-sm text-slate-300 mt-1">مشروعات رئيسية</div>
              </div>
              <div class="glass-dark rounded-2xl p-4 sm:p-5">
                <div class="text-2xl sm:text-3xl font-extrabold text-gold font-en">${cities.length}</div>
                <div class="text-xs sm:text-sm text-slate-300 mt-1">مدن استراتيجية</div>
              </div>
              <div class="glass-dark rounded-2xl p-4 sm:p-5">
                <div class="text-2xl sm:text-3xl font-extrabold text-gold font-en">1</div>
                <div class="text-xs sm:text-sm text-slate-300 mt-1">رؤية: التشغيل أولًا</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="py-20 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div class="text-xs font-bold tracking-widest text-gold-dark font-en mb-3">ABOUT THE CITY</div>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-obsidian mb-5">تطوير عقاري يبدأ من فهم السوق</h2>
            <p class="text-slate-600 leading-relaxed mb-4">The City Developments شركة تطوير عقاري تركز على المشروعات التجارية، واختيار المواقع ذات القيمة الاستثمارية، والتصميم المدروس، وجودة التنفيذ.</p>
            <p class="text-slate-600 leading-relaxed mb-8">هدفنا هو تطوير مساحات تخدم السكان والعلامات التجارية والمستثمرين، وتدعم حركة تشغيل حقيقية داخل المشروع.</p>
            <button type="button" onclick="PublicApp.navigate('about')" class="text-obsidian font-bold hover:text-gold-dark transition">اعرف أكثر عن الشركة ←</button>
          </div>
          <div class="rounded-3xl overflow-hidden shadow-2xl border border-sandDark">
            <img src="/assets/atrium.jpg" alt="The City Atrium" class="w-full h-80 sm:h-96 object-cover" />
          </div>
        </div>
      </section>

      <section class="py-20 bg-sand">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <div class="text-xs font-bold tracking-widest text-gold-dark font-en mb-2">OUR PROJECTS</div>
              <h2 class="text-3xl sm:text-4xl font-extrabold text-obsidian">مشروعاتنا</h2>
            </div>
            <button type="button" onclick="PublicApp.navigate('projects')" class="text-sm font-bold text-obsidian hover:text-gold-dark">عرض كل المشروعات ←</button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            ${state.projects.slice(0, 6).map(renderProjectCard).join('')}
          </div>
        </div>
      </section>

      ${spotlight ? `
      <section class="py-20 bg-obsidian text-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div class="text-xs font-bold tracking-widest text-gold font-en mb-3">${esc(spotlight.name.toUpperCase())} • ${esc(spotlight.city)}</div>
            <h2 class="text-3xl sm:text-4xl font-extrabold mb-5">في قلب كتلة سكنية قائمة</h2>
            <p class="text-slate-300 leading-relaxed mb-7">${esc(spotlight.description)}</p>
            <div class="flex flex-wrap gap-2 mb-8">
              ${(spotlight.highlights || []).map(h => `<span class="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 border border-gold/30 text-gold-light">${esc(h)}</span>`).join('')}
            </div>
            <button type="button" onclick="PublicApp.openProjectModal('${esc(spotlight.id)}')" class="px-6 py-3 rounded-xl gold-gradient text-obsidian font-bold text-sm">تفاصيل ${esc(spotlight.name)}</button>
          </div>
          <div class="rounded-3xl overflow-hidden border border-gold/30 shadow-2xl">
            <img src="${esc(spotlight.image || '/assets/masa-mall.jpg')}" alt="${esc(spotlight.name)}" class="w-full h-80 sm:h-[420px] object-cover" />
          </div>
        </div>
      </section>` : ''}

      <section class="py-20 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-14">
            <div class="text-xs font-bold tracking-widest text-gold-dark font-en mb-2">OUR APPROACH</div>
            <h2 class="text-2xl sm:text-4xl font-extrabold text-obsidian font-en mb-4">Designed for Business. Built for Operation.</h2>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            ${approach.map(a => `
              <div class="p-6 rounded-3xl bg-sand border border-sandDark card-lift">
                <div class="flex items-center justify-between mb-6">
                  <span class="text-2xl font-extrabold text-gold font-en">${a.num}</span>
                  <div class="w-10 h-10 rounded-xl bg-obsidian text-gold flex items-center justify-center"><i data-lucide="${a.icon}" class="w-5 h-5"></i></div>
                </div>
                <h3 class="text-lg font-bold text-obsidian mb-2">${a.title}</h3>
                <p class="text-sm text-slate-600">${a.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="py-20 bg-sand">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 class="text-3xl sm:text-4xl font-extrabold text-obsidian mb-10">قيادة The City Developments</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-7">
            ${state.leaders.map(l => `
              <div class="bg-white rounded-3xl p-8 border border-sandDark card-lift flex items-start gap-5">
                <div class="w-16 h-16 rounded-2xl bg-obsidian text-gold font-en font-extrabold text-xl flex items-center justify-center shrink-0 border border-gold/40">${esc(l.initials)}</div>
                <div>
                  <div class="text-xs font-bold text-gold-dark font-en">${esc(l.roleEn)}</div>
                  <h3 class="text-xl font-bold text-obsidian font-en">${esc(l.name)}</h3>
                  <div class="text-xs font-semibold text-slate-500 mb-3">${esc(l.roleAr)}</div>
                  <p class="text-sm text-slate-600 leading-relaxed">${esc(l.bio)}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderAbout() {
    return `
      <section class="bg-obsidian text-white py-16">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-xs font-bold text-gold font-en mb-2">ABOUT US</div>
          <h1 class="text-3xl sm:text-5xl font-extrabold">عن The City Developments</h1>
        </div>
      </section>
      <section class="py-16 bg-sand">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 class="text-3xl font-extrabold text-obsidian mb-8">ما الذي يقود قراراتنا؟</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            ${state.values.map((v, i) => `
              <div class="bg-white rounded-3xl p-6 border border-sandDark card-lift">
                <div class="text-2xl font-extrabold text-gold font-en mb-4">${String(i + 1).padStart(2, '0')}</div>
                <h3 class="text-lg font-bold text-obsidian mb-2">${esc(v.title)}</h3>
                <p class="text-sm text-slate-600">${esc(v.desc)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderProjects() {
    const cities = [...new Set(state.projects.map(p => p.city).filter(Boolean))];
    const filtered = state.projects.filter(p => {
      const mc = filterCity === 'all' || p.city === filterCity;
      const ms = filterStatus === 'all' || p.status === filterStatus;
      const q = searchQuery.trim().toLowerCase();
      const mq = !q || p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
      return mc && ms && mq;
    });

    return `
      <section class="bg-obsidian text-white py-16">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 class="text-3xl sm:text-5xl font-extrabold">مشروعاتنا</h1>
        </div>
      </section>
      <section class="py-12 bg-sand min-h-[60vh]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="bg-white rounded-2xl p-4 border border-sandDark mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <input id="pub-search" type="text" value="${esc(searchQuery)}" placeholder="ابحث باسم المشروع أو المدينة..." class="px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-gold" />
            <select id="pub-city" class="px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="all">جميع المدن</option>
              ${cities.map(c => `<option value="${esc(c)}" ${filterCity === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
            <select id="pub-status" class="px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="all">جميع الحالات</option>
              <option value="قائم" ${filterStatus === 'قائم' ? 'selected' : ''}>قائم</option>
              <option value="قيد التطوير" ${filterStatus === 'قيد التطوير' ? 'selected' : ''}>قيد التطوير</option>
              <option value="قريبًا" ${filterStatus === 'قريبًا' ? 'selected' : ''}>قريبًا</option>
            </select>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            ${filtered.map(renderProjectCard).join('') || '<p class="text-slate-500">لا توجد مشروعات مطابقة.</p>'}
          </div>
        </div>
      </section>
    `;
  }

  function renderInvestment() {
    return `
      <section class="bg-obsidian text-white py-16">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 class="text-3xl sm:text-5xl font-extrabold mb-3">مفهوم الاستثمار</h1>
          <p class="text-slate-300 max-w-2xl">القيمة لا تتوقف عند شراء الوحدة — الموقع والحركة والتصميم وقدرة التشغيل هم أساس نجاح الاستثمار التجاري.</p>
        </div>
      </section>
      <section class="py-16 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div class="p-7 rounded-3xl bg-sand border border-gold/40 max-w-3xl">
            <div class="text-xs font-bold text-gold-dark font-en mb-2">MANDATORY RENT CONCEPT</div>
            <h2 class="text-2xl font-extrabold text-obsidian mb-3">مفهوم الإيجار الإلزامي</h2>
            <p class="text-slate-700 leading-relaxed text-sm mb-3">يُطرح في بعض العروض الاستثمارية إطار إيجاري مرتبط ببنود التعاقد والتشغيل. التفاصيل النهائية تعتمد فقط على العقد الرسمي والعرض الساري وقت التعاقد.</p>
            <p class="text-xs text-slate-500">هذه الصفحة تعريفية وليست وعدًا بعائد أو ضمانًا ماليًا.</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            ${journey.map(s => `
              <div class="p-6 rounded-3xl bg-sand border border-sandDark">
                <div class="text-3xl font-extrabold text-gold font-en mb-3">${s.num}</div>
                <h3 class="font-bold text-obsidian mb-1">${s.title}</h3>
                <p class="text-xs text-slate-600">${s.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderLeadership() {
    return `
      <section class="bg-obsidian text-white py-16">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 class="text-3xl sm:text-5xl font-extrabold">قيادة الشركة</h1>
        </div>
      </section>
      <section class="py-16 bg-sand min-h-[55vh]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          ${state.leaders.map(l => `
            <div class="bg-white rounded-3xl p-8 border border-sandDark card-lift">
              <div class="flex items-center gap-5 mb-5">
                <div class="w-20 h-20 rounded-2xl bg-obsidian text-gold font-en font-extrabold text-2xl flex items-center justify-center border border-gold/40">${esc(l.initials)}</div>
                <div>
                  <div class="text-xs font-bold text-gold-dark font-en">${esc(l.roleEn)}</div>
                  <h2 class="text-2xl font-bold text-obsidian font-en">${esc(l.name)}</h2>
                  <div class="text-sm font-semibold text-slate-500">${esc(l.roleAr)}</div>
                </div>
              </div>
              <p class="text-slate-600 leading-relaxed">${esc(l.bio)}</p>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderContact() {
    return `
      <section class="bg-obsidian text-white py-16">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 class="text-3xl sm:text-5xl font-extrabold">تواصل معنا</h1>
        </div>
      </section>
      <section class="py-16 bg-sand">
        <div class="max-w-3xl mx-auto px-4">
          <form id="contact-form" class="bg-white rounded-3xl p-8 border border-sandDark shadow-sm space-y-4">
            <h2 class="text-2xl font-extrabold text-obsidian mb-2">أرسل استفسارك</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input id="cf-name" type="text" required placeholder="الاسم الكامل *" class="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <input id="cf-phone" type="tel" required placeholder="رقم الهاتف *" class="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input id="cf-email" type="email" placeholder="البريد الإلكتروني" class="px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <select id="cf-project" class="px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                ${state.projects.map(p => `<option value="${esc(p.name)}">${esc(p.name)}</option>`).join('')}
                <option value="استفسار عام">استفسار عام</option>
              </select>
            </div>
            <textarea id="cf-message" rows="4" required placeholder="اكتب رسالتك *" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"></textarea>
            <button type="submit" class="px-8 py-3 rounded-xl gold-gradient text-obsidian font-bold text-sm">إرسال الاستفسار</button>
          </form>
        </div>
      </section>
    `;
  }

  function openProjectModal(id) {
    const p = state.projects.find(x => x.id === id);
    if (!p) return;
    const modal = document.getElementById('project-modal');
    const content = document.getElementById('project-modal-content');
    const hasFloors = Array.isArray(p.floors) && p.floors.length > 0;

    content.innerHTML = `
      <div class="relative h-64 bg-obsidian">
        <img src="${esc(p.image || '/assets/hero.jpg')}" alt="${esc(p.name)}" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent"></div>
        <button type="button" onclick="PublicApp.closeProjectModal()" class="absolute top-4 left-4 w-9 h-9 rounded-full bg-obsidian/70 text-white flex items-center justify-center"><i data-lucide="x" class="w-5 h-5"></i></button>
        <div class="absolute bottom-5 right-6 text-white">
          <h2 class="text-3xl font-extrabold font-en">${esc(p.name)}</h2>
          <p class="text-sm text-gold">${esc(p.city)} • ${esc(p.status)}</p>
        </div>
      </div>
      <div class="p-6 space-y-6 max-h-[65vh] overflow-y-auto">
        <p class="text-slate-600 leading-relaxed">${esc(p.description)}</p>
        ${(p.locationDetails || p.unitTypes || p.startingPrice || p.paymentPlan || p.deliveryDate || p.totalFloors) ? `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          ${p.locationDetails ? `<div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[11px] text-slate-500 font-bold mb-0.5">الموقع والمعالم</div><div class="text-obsidian font-semibold">${esc(p.locationDetails)}</div></div>` : ''}
          ${p.unitTypes ? `<div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[11px] text-slate-500 font-bold mb-0.5">أنواع الوحدات</div><div class="text-obsidian font-semibold">${esc(p.unitTypes)}</div></div>` : ''}
          ${p.startingPrice ? `<div class="p-3 rounded-xl bg-amber-50/70 border border-gold/30"><div class="text-[11px] text-gold-dark font-bold mb-0.5">السعر يبدأ من</div><div class="text-obsidian font-bold">${esc(p.startingPrice)}</div></div>` : ''}
          ${p.paymentPlan ? `<div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200"><div class="text-[11px] text-emerald-700 font-bold mb-0.5">أنظمة السداد</div><div class="text-obsidian font-semibold">${esc(p.paymentPlan)}</div></div>` : ''}
          ${p.deliveryDate ? `<div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[11px] text-slate-500 font-bold mb-0.5">موعد الاستلام</div><div class="text-obsidian font-semibold">${esc(p.deliveryDate)}</div></div>` : ''}
          ${p.totalFloors ? `<div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[11px] text-slate-500 font-bold mb-0.5">تكوين المبنى</div><div class="text-obsidian font-semibold">${esc(p.totalFloors)}</div></div>` : ''}
        </div>` : ''}
        ${(p.highlights && p.highlights.length) ? `<div class="flex flex-wrap gap-2">${p.highlights.map(h => `<span class="px-3 py-1 rounded-full bg-sand border border-sandDark text-xs font-semibold text-obsidian">${esc(h)}</span>`).join('')}</div>` : ''}
        ${p.landArea ? `
        <div class="grid grid-cols-3 gap-4 text-center">
          <div class="p-4 rounded-2xl bg-sand border border-sandDark"><div class="font-extrabold font-en text-lg">${Number(p.landArea).toLocaleString()} م²</div><div class="text-xs text-slate-500">مساحة الأرض</div></div>
          <div class="p-4 rounded-2xl bg-sand border border-sandDark"><div class="font-extrabold font-en text-lg text-gold-dark">${p.builtRatio ?? '-'}%</div><div class="text-xs text-slate-500">البناء</div></div>
          <div class="p-4 rounded-2xl bg-sand border border-sandDark"><div class="font-extrabold font-en text-lg text-emerald-700">${p.plazaRatio ?? '-'}%</div><div class="text-xs text-slate-500">البلازا</div></div>
        </div>` : ''}
        ${hasFloors ? `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <table class="w-full text-sm text-right border border-sandDark rounded-xl overflow-hidden">
            <thead class="bg-sand text-xs"><tr><th class="p-2.5">الدور</th><th class="p-2.5">النشاط</th><th class="p-2.5">المساحة</th></tr></thead>
            <tbody class="divide-y">${p.floors.map(f => `<tr><td class="p-2.5 font-semibold">${esc(f.label)}</td><td class="p-2.5">${esc(f.usage)}</td><td class="p-2.5 font-en text-gold-dark font-bold">${Number(f.area).toLocaleString()} م²</td></tr>`).join('')}</tbody>
          </table>
          <div class="relative h-56"><canvas id="pub-floor-chart"></canvas></div>
        </div>` : ''}
      </div>
    `;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    lucide.createIcons({ root: modal });

    if (hasFloors) {
      setTimeout(() => {
        if (modalChart) modalChart.destroy();
        const canvas = document.getElementById('pub-floor-chart');
        if (!canvas) return;
        modalChart = new Chart(canvas, {
          type: 'bar',
          data: {
            labels: p.floors.map(f => f.label),
            datasets: [{ data: p.floors.map(f => f.area), backgroundColor: ['#C5A059', '#D9BC82', '#121923', '#1E293B', '#A37E36'], borderRadius: 8 }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });
      }, 40);
    }
  }

  function closeProjectModal() {
    if (modalChart) { modalChart.destroy(); modalChart = null; }
    const m = document.getElementById('project-modal');
    m.classList.add('hidden');
    m.classList.remove('flex');
  }

  function bindEvents() {
    const ps = document.getElementById('pub-search');
    if (ps) ps.addEventListener('input', e => { searchQuery = e.target.value; render(); });
    const pc = document.getElementById('pub-city');
    if (pc) pc.addEventListener('change', e => { filterCity = e.target.value; render(); });
    const pst = document.getElementById('pub-status');
    if (pst) pst.addEventListener('change', e => { filterStatus = e.target.value; render(); });

    const cf = document.getElementById('contact-form');
    if (cf) {
      cf.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await API.submitInquiry({
            name: document.getElementById('cf-name').value.trim(),
            phone: document.getElementById('cf-phone').value.trim(),
            email: document.getElementById('cf-email').value.trim(),
            project: document.getElementById('cf-project').value,
            message: document.getElementById('cf-message').value.trim()
          });
          cf.reset();
          showToast('تم إرسال استفسارك وحفظه في قاعدة البيانات بنجاح!');
        } catch (err) {
          showToast(err.message || 'تعذّر إرسال الاستفسار.', 'error');
        }
      });
    }
  }

  function render() {
    const root = document.getElementById('app-root');
    if (currentView === 'home') root.innerHTML = renderHome();
    else if (currentView === 'about') root.innerHTML = renderAbout();
    else if (currentView === 'projects') root.innerHTML = renderProjects();
    else if (currentView === 'investment') root.innerHTML = renderInvestment();
    else if (currentView === 'leadership') root.innerHTML = renderLeadership();
    else if (currentView === 'contact') root.innerHTML = renderContact();

    document.querySelectorAll('#desktop-nav [data-nav]').forEach(btn => {
      btn.classList.toggle('nav-link-active', btn.dataset.nav === currentView);
    });
    updateFooter();
    bindEvents();
    lucide.createIcons();
  }

  function navigate(view) {
    currentView = view;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function init() {
    try {
      const [settingsRes, projectsRes, leadersRes, valuesRes] = await Promise.all([
        API.getSettings(),
        API.getProjects(),
        API.getLeaders(),
        API.getValues()
      ]);
      state.settings = settingsRes.settings || {};
      state.projects = projectsRes.projects || [];
      state.leaders = leadersRes.leaders || [];
      state.values = valuesRes.values || [];
      render();
    } catch (err) {
      document.getElementById('app-root').innerHTML = `
        <div class="min-h-[60vh] flex items-center justify-center p-6 text-center">
          <div class="bg-white p-8 rounded-2xl border border-red-200 max-w-md">
            <h2 class="text-lg font-bold text-red-700 mb-2">تعذّر الاتصال بالخادم</h2>
            <p class="text-sm text-slate-600">${esc(err.message)}</p>
          </div>
        </div>
      `;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  return { navigate, toggleMobileMenu, openProjectModal, closeProjectModal };
})();
