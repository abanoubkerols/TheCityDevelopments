/**
 * Admin Dashboard Logic — Protected by JWT Auth & Connected to SQLite Backend
 */
const AdminApp = (() => {
  let user = null;
  let tab = 'overview';
  let data = { projects: [], inquiries: [], leaders: [], values: [], settings: {} };
  let charts = {};
  let confirmCb = null;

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
    const cls = type === 'error' ? 'bg-red-600 text-white' : type === 'info' ? 'bg-obsidian text-gold border border-gold/40' : 'bg-emerald-600 text-white';
    const el = document.createElement('div');
    el.className = `pointer-events-auto px-4 py-3 rounded-xl shadow-xl text-sm font-semibold fade-in ${cls}`;
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function openConfirm(title, message, cb) {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    confirmCb = cb;
    const m = document.getElementById('confirm-modal');
    m.classList.remove('hidden');
    m.classList.add('flex');
  }

  function closeConfirm() {
    const m = document.getElementById('confirm-modal');
    m.classList.add('hidden');
    m.classList.remove('flex');
    confirmCb = null;
  }

  function destroyCharts() {
    Object.values(charts).forEach(ch => ch && ch.destroy());
    charts = {};
  }

  function showLoginView() {
    document.getElementById('login-view').classList.remove('hidden');
    document.getElementById('dashboard-view').classList.add('hidden');
    lucide.createIcons();
  }

  function showDashboardView() {
    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('dashboard-view').classList.remove('hidden');
    document.getElementById('admin-user-label').textContent = user ? `${user.name} • ${user.email}` : '';
    render();
  }

  async function loadAllData() {
    const [p, i, l, v, s] = await Promise.all([
      API.getProjects(),
      API.getInquiries(),
      API.getLeaders(),
      API.getValues(),
      API.getSettings()
    ]);
    data = {
      projects: p.projects || [],
      inquiries: i.inquiries || [],
      leaders: l.leaders || [],
      values: v.values || [],
      settings: s.settings || {}
    };
  }

  async function checkAuth() {
    try {
      const res = await API.me();
      user = res.user;
      await loadAllData();
      showDashboardView();
    } catch {
      showLoginView();
    }
  }

  async function logout() {
    try {
      await API.logout();
    } finally {
      user = null;
      showLoginView();
      showToast('تم تسجيل الخروج بنجاح.', 'info');
    }
  }

  function setTab(nextTab) {
    tab = nextTab;
    render();
  }

  function renderTabs() {
    const newInq = data.inquiries.filter(i => i.status === 'جديد').length;
    const tabs = [
      { id: 'overview', label: 'نظرة عامة', icon: 'bar-chart-3' },
      { id: 'projects', label: `المشروعات (${data.projects.length})`, icon: 'building-2' },
      { id: 'inquiries', label: `الاستفسارات${newInq ? ` (${newInq})` : ''}`, icon: 'inbox' },
      { id: 'leadership', label: 'الإدارة والقيم', icon: 'users' },
      { id: 'settings', label: 'الإعدادات والأمان', icon: 'settings' }
    ];
    document.getElementById('admin-tabs').innerHTML = tabs.map(t => `
      <button type="button" onclick="AdminApp.setTab('${t.id}')" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition ${tab === t.id ? 'admin-tab-active' : 'bg-white text-slate-700 border border-slate-200 hover:border-gold'}">
        <i data-lucide="${t.icon}" class="w-4 h-4"></i>
        <span>${t.label}</span>
      </button>
    `).join('');
  }

  function renderOverview() {
    const cities = [...new Set(data.projects.map(p => p.city).filter(Boolean))];
    const newInq = data.inquiries.filter(i => i.status === 'جديد').length;
    return `
      <div class="space-y-6">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl p-5 border border-slate-200"><div class="text-xs font-bold text-slate-500 mb-2">إجمالي المشروعات</div><div class="text-3xl font-extrabold font-en text-obsidian">${data.projects.length}</div></div>
          <div class="bg-white rounded-2xl p-5 border border-slate-200"><div class="text-xs font-bold text-slate-500 mb-2">المدن</div><div class="text-3xl font-extrabold font-en text-obsidian">${cities.length}</div></div>
          <div class="bg-white rounded-2xl p-5 border border-slate-200"><div class="text-xs font-bold text-slate-500 mb-2">استفسارات جديدة</div><div class="text-3xl font-extrabold font-en text-red-600">${newInq}</div></div>
          <div class="bg-white rounded-2xl p-5 border border-slate-200"><div class="text-xs font-bold text-slate-500 mb-2">أعضاء الإدارة</div><div class="text-3xl font-extrabold font-en text-obsidian">${data.leaders.length}</div></div>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-white rounded-2xl p-6 border border-slate-200"><h3 class="font-bold mb-4">المشروعات حسب المدينة</h3><div class="relative h-64"><canvas id="adm-city-chart"></canvas></div></div>
          <div class="bg-white rounded-2xl p-6 border border-slate-200"><h3 class="font-bold mb-4">حالة الاستفسارات</h3><div class="relative h-64"><canvas id="adm-inq-chart"></canvas></div></div>
        </div>
      </div>
    `;
  }

  function initCharts() {
    if (tab !== 'overview') return;
    destroyCharts();
    setTimeout(() => {
      const cityMap = {};
      data.projects.forEach(p => { cityMap[p.city] = (cityMap[p.city] || 0) + 1; });
      const cc = document.getElementById('adm-city-chart');
      if (cc) {
        charts.city = new Chart(cc, {
          type: 'bar',
          data: { labels: Object.keys(cityMap), datasets: [{ data: Object.values(cityMap), backgroundColor: '#C5A059', borderRadius: 8 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
        });
      }
      const statuses = ['جديد', 'تم التواصل', 'مغلق'];
      const ic = document.getElementById('adm-inq-chart');
      if (ic) {
        charts.inq = new Chart(ic, {
          type: 'doughnut',
          data: { labels: statuses, datasets: [{ data: statuses.map(s => data.inquiries.filter(i => i.status === s).length), backgroundColor: ['#EF4444', '#10B981', '#94A3B8'] }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
        });
      }
    }, 30);
  }

  function renderProjects() {
    return `
      <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 class="font-bold text-obsidian">إدارة المشروعات (SQLite)</h3>
          <button type="button" onclick="AdminApp.openProjectModal()" class="px-4 py-2 rounded-xl gold-gradient text-obsidian font-bold text-sm">+ إضافة مشروع</button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-right">
            <thead class="bg-slate-50 text-xs text-slate-600">
              <tr><th class="px-5 py-3">المشروع</th><th class="px-5 py-3">المدينة</th><th class="px-5 py-3">الحالة</th><th class="px-5 py-3">مميز</th><th class="px-5 py-3 text-left">إجراءات</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${data.projects.map(p => `
                <tr class="admin-table-row">
                  <td class="px-5 py-3 font-bold font-en">${esc(p.name)}</td>
                  <td class="px-5 py-3">${esc(p.city)}</td>
                  <td class="px-5 py-3">${esc(p.status)}</td>
                  <td class="px-5 py-3"><button type="button" onclick="AdminApp.setSpotlight('${esc(p.id)}')" class="${p.spotlight ? 'text-gold font-bold' : 'text-slate-400'}">${p.spotlight ? '★ مميز' : '☆ تعيين'}</button></td>
                  <td class="px-5 py-3 text-left whitespace-nowrap">
                    <button type="button" onclick="AdminApp.openProjectModal('${esc(p.id)}')" class="px-3 py-1 rounded-lg bg-slate-100 text-xs font-bold ml-1">تعديل</button>
                    <button type="button" onclick="AdminApp.deleteProject('${esc(p.id)}')" class="px-3 py-1 rounded-lg bg-red-50 text-red-600 text-xs font-bold">حذف</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderInquiries() {
    return `
      <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div class="p-5 border-b border-slate-100"><h3 class="font-bold text-obsidian">استفسارات العملاء (${data.inquiries.length})</h3></div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-right">
            <thead class="bg-slate-50 text-xs text-slate-600">
              <tr><th class="px-5 py-3">العميل</th><th class="px-5 py-3">المشروع</th><th class="px-5 py-3">الرسالة</th><th class="px-5 py-3">الحالة</th><th class="px-5 py-3 text-left">حذف</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${data.inquiries.map(i => `
                <tr class="admin-table-row">
                  <td class="px-5 py-3"><div class="font-bold">${esc(i.name)}</div><div class="text-xs text-slate-500 font-en">${esc(i.phone)}</div></td>
                  <td class="px-5 py-3 font-en text-gold-dark font-semibold">${esc(i.project)}</td>
                  <td class="px-5 py-3 text-slate-600 max-w-xs">${esc(i.message)}</td>
                  <td class="px-5 py-3">
                    <select onchange="AdminApp.updateInquiryStatus('${esc(i.id)}', this.value)" class="px-2.5 py-1 rounded-lg border text-xs font-bold bg-white">
                      <option value="جديد" ${i.status === 'جديد' ? 'selected' : ''}>جديد</option>
                      <option value="تم التواصل" ${i.status === 'تم التواصل' ? 'selected' : ''}>تم التواصل</option>
                      <option value="مغلق" ${i.status === 'مغلق' ? 'selected' : ''}>مغلق</option>
                    </select>
                  </td>
                  <td class="px-5 py-3 text-left"><button type="button" onclick="AdminApp.deleteInquiry('${esc(i.id)}')" class="px-3 py-1 rounded-lg bg-red-50 text-red-600 text-xs font-bold">حذف</button></td>
                </tr>
              `).join('') || '<tr><td colspan="5" class="p-8 text-center text-slate-500">لا توجد استفسارات.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderLeadership() {
    return `
      <div class="space-y-6">
        <div class="bg-white rounded-2xl border border-slate-200 p-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-bold">أعضاء الإدارة</h3>
            <button type="button" onclick="AdminApp.openLeaderModal()" class="px-4 py-2 rounded-xl gold-gradient text-obsidian font-bold text-xs">+ إضافة عضو</button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${data.leaders.map(l => `
              <div class="p-4 rounded-xl border border-slate-200 flex justify-between items-start gap-3">
                <div><div class="font-bold font-en">${esc(l.name)}</div><div class="text-xs text-gold-dark font-semibold">${esc(l.roleAr)}</div></div>
                <div class="flex gap-1.5">
                  <button type="button" onclick="AdminApp.openLeaderModal('${esc(l.id)}')" class="px-2.5 py-1 rounded bg-slate-100 text-xs font-bold">تعديل</button>
                  <button type="button" onclick="AdminApp.deleteLeader('${esc(l.id)}')" class="px-2.5 py-1 rounded bg-red-50 text-red-600 text-xs font-bold">حذف</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200 p-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-bold">قيم الشركة</h3>
            <button type="button" onclick="AdminApp.openValueModal()" class="px-4 py-2 rounded-xl gold-gradient text-obsidian font-bold text-xs">+ إضافة قيمة</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            ${data.values.map(v => `
              <div class="p-4 rounded-xl border border-slate-200 flex flex-col justify-between gap-3">
                <div><div class="font-bold text-sm">${esc(v.title)}</div><p class="text-xs text-slate-600 mt-1">${esc(v.desc)}</p></div>
                <div class="flex gap-1.5 justify-end">
                  <button type="button" onclick="AdminApp.openValueModal('${esc(v.id)}')" class="px-2 py-1 rounded bg-slate-100 text-xs font-bold">تعديل</button>
                  <button type="button" onclick="AdminApp.deleteValue('${esc(v.id)}')" class="px-2 py-1 rounded bg-red-50 text-red-600 text-xs font-bold">حذف</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderSettings() {
    const s = data.settings;
    return `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form id="adm-settings-form" class="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h3 class="font-bold text-obsidian">إعدادات الموقع</h3>
          <input id="sf-heroTitle" type="text" value="${esc(s.heroTitle)}" placeholder="عنوان الـ Hero" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <textarea id="sf-heroSubtitle" rows="2" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm">${esc(s.heroSubtitle)}</textarea>
          <div class="grid grid-cols-2 gap-4">
            <input id="sf-phone1" type="text" value="${esc(s.phone1)}" placeholder="هاتف 1" class="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-en" />
            <input id="sf-phone2" type="text" value="${esc(s.phone2)}" placeholder="هاتف 2" class="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-en" />
            <input id="sf-email" type="email" value="${esc(s.email)}" placeholder="البريد" class="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-en" />
            <input id="sf-whatsapp" type="text" value="${esc(s.whatsapp)}" placeholder="WhatsApp" class="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-en" />
          </div>
          <input id="sf-address" type="text" value="${esc(s.address)}" placeholder="العنوان" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <button type="submit" class="px-6 py-2.5 rounded-xl gold-gradient text-obsidian font-bold text-sm">حفظ الإعدادات</button>
        </form>

        <div class="space-y-4">
          <form id="adm-password-form" class="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h3 class="font-bold text-obsidian text-sm">تغيير كلمة مرور الأدمن</h3>
            <input id="pw-current" type="password" required placeholder="كلمة المرور الحالية" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            <input id="pw-new" type="password" required minlength="8" placeholder="كلمة المرور الجديدة (8+ أحرف)" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            <button type="submit" class="w-full py-2.5 rounded-xl bg-obsidian text-gold font-bold text-sm">تحديث كلمة المرور</button>
          </form>
          <a href="/api/settings/backup" class="block text-center w-full py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-sm text-obsidian hover:bg-slate-50">تحميل نسخة احتياطية JSON</a>
        </div>
      </div>
    `;
  }

  function render() {
    renderTabs();
    const content = document.getElementById('admin-content');
    if (tab === 'overview') content.innerHTML = renderOverview();
    else if (tab === 'projects') content.innerHTML = renderProjects();
    else if (tab === 'inquiries') content.innerHTML = renderInquiries();
    else if (tab === 'leadership') content.innerHTML = renderLeadership();
    else if (tab === 'settings') content.innerHTML = renderSettings();

    const sf = document.getElementById('adm-settings-form');
    if (sf) {
      sf.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const res = await API.updateSettings({
            heroTitle: document.getElementById('sf-heroTitle').value.trim(),
            heroSubtitle: document.getElementById('sf-heroSubtitle').value.trim(),
            phone1: document.getElementById('sf-phone1').value.trim(),
            phone2: document.getElementById('sf-phone2').value.trim(),
            email: document.getElementById('sf-email').value.trim(),
            whatsapp: document.getElementById('sf-whatsapp').value.trim(),
            address: document.getElementById('sf-address').value.trim()
          });
          data.settings = res.settings;
          showToast('تم حفظ الإعدادات في قاعدة البيانات.');
        } catch (err) { showToast(err.message, 'error'); }
      });
    }

    const pf = document.getElementById('adm-password-form');
    if (pf) {
      pf.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await API.changePassword(document.getElementById('pw-current').value, document.getElementById('pw-new').value);
          pf.reset();
          showToast('تم تغيير كلمة المرور بنجاح.');
        } catch (err) { showToast(err.message, 'error'); }
      });
    }

    initCharts();
    lucide.createIcons();
  }

  function openProjectModal(id = '') {
    document.getElementById('admin-project-form').reset();
    document.getElementById('pf-id').value = id;
    if (id) {
      const p = data.projects.find(x => x.id === id);
      if (!p) return;
      document.getElementById('admin-project-modal-title').textContent = 'تعديل المشروع';
      document.getElementById('pf-name').value = p.name;
      document.getElementById('pf-city').value = p.city;
      document.getElementById('pf-category').value = p.category;
      document.getElementById('pf-status').value = p.status;
      document.getElementById('pf-description').value = p.description;
      document.getElementById('pf-highlights').value = (p.highlights || []).join(', ');
      document.getElementById('pf-landArea').value = p.landArea ?? '';
      document.getElementById('pf-builtRatio').value = p.builtRatio ?? '';
      document.getElementById('pf-plazaRatio').value = p.plazaRatio ?? '';
      document.getElementById('pf-image').value = p.image || '';
      document.getElementById('pf-spotlight').checked = Boolean(p.spotlight);
    } else {
      document.getElementById('admin-project-modal-title').textContent = 'إضافة مشروع جديد';
      document.getElementById('pf-image').value = '/assets/masa-mall.jpg';
    }
    const m = document.getElementById('admin-project-modal');
    m.classList.remove('hidden'); m.classList.add('flex');
    lucide.createIcons({ root: m });
  }

  function closeProjectModal() {
    const m = document.getElementById('admin-project-modal');
    m.classList.add('hidden'); m.classList.remove('flex');
  }

  async function setSpotlight(id) {
    try { await API.setSpotlight(id); await loadAllData(); render(); showToast('تم تحديث المشروع المميز.'); }
    catch (err) { showToast(err.message, 'error'); }
  }

  function deleteProject(id) {
    openConfirm('حذف المشروع', 'هل تريد حذف هذا المشروع نهائيًا من قاعدة البيانات؟', async () => {
      try { await API.deleteProject(id); await loadAllData(); render(); showToast('تم حذف المشروع.'); }
      catch (err) { showToast(err.message, 'error'); }
    });
  }

  async function updateInquiryStatus(id, status) {
    try { await API.updateInquiryStatus(id, status); await loadAllData(); render(); showToast('تم تحديث الحالة.'); }
    catch (err) { showToast(err.message, 'error'); }
  }

  function deleteInquiry(id) {
    openConfirm('حذف الاستفسار', 'هل تريد حذف رسالة العميل نهائيًا؟', async () => {
      try { await API.deleteInquiry(id); await loadAllData(); render(); showToast('تم حذف الرسالة.'); }
      catch (err) { showToast(err.message, 'error'); }
    });
  }

  function openLeaderModal(id = '') {
    document.getElementById('admin-leader-form').reset();
    document.getElementById('lf-id').value = id;
    if (id) {
      const l = data.leaders.find(x => x.id === id);
      if (!l) return;
      document.getElementById('lf-name').value = l.name;
      document.getElementById('lf-initials').value = l.initials;
      document.getElementById('lf-roleAr').value = l.roleAr;
      document.getElementById('lf-roleEn').value = l.roleEn || '';
      document.getElementById('lf-bio').value = l.bio;
    }
    const m = document.getElementById('admin-leader-modal');
    m.classList.remove('hidden'); m.classList.add('flex');
  }

  function closeLeaderModal() {
    const m = document.getElementById('admin-leader-modal');
    m.classList.add('hidden'); m.classList.remove('flex');
  }

  function deleteLeader(id) {
    openConfirm('حذف عضو', 'هل تريد حذف عضو الإدارة؟', async () => {
      try { await API.deleteLeader(id); await loadAllData(); render(); showToast('تم الحذف.'); }
      catch (err) { showToast(err.message, 'error'); }
    });
  }

  function openValueModal(id = '') {
    document.getElementById('admin-value-form').reset();
    document.getElementById('vf-id').value = id;
    if (id) {
      const v = data.values.find(x => x.id === id);
      if (!v) return;
      document.getElementById('vf-title').value = v.title;
      document.getElementById('vf-desc').value = v.desc;
    }
    const m = document.getElementById('admin-value-modal');
    m.classList.remove('hidden'); m.classList.add('flex');
  }

  function closeValueModal() {
    const m = document.getElementById('admin-value-modal');
    m.classList.add('hidden'); m.classList.remove('flex');
  }

  function deleteValue(id) {
    openConfirm('حذف قيمة', 'هل تريد حذف هذه القيمة؟', async () => {
      try { await API.deleteValue(id); await loadAllData(); render(); showToast('تم الحذف.'); }
      catch (err) { showToast(err.message, 'error'); }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('confirm-cancel-btn').addEventListener('click', closeConfirm);
    document.getElementById('confirm-ok-btn').addEventListener('click', () => {
      if (confirmCb) confirmCb();
      closeConfirm();
    });

    document.getElementById('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('login-error');
      errBox.classList.add('hidden');
      try {
        const res = await API.login(document.getElementById('login-email').value.trim(), document.getElementById('login-password').value);
        user = res.user;
        await loadAllData();
        showDashboardView();
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    });

    document.getElementById('admin-project-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('pf-id').value;
      const payload = {
        name: document.getElementById('pf-name').value.trim(),
        city: document.getElementById('pf-city').value.trim(),
        category: document.getElementById('pf-category').value.trim(),
        status: document.getElementById('pf-status').value,
        description: document.getElementById('pf-description').value.trim(),
        highlights: document.getElementById('pf-highlights').value,
        landArea: document.getElementById('pf-landArea').value || null,
        builtRatio: document.getElementById('pf-builtRatio').value || null,
        plazaRatio: document.getElementById('pf-plazaRatio').value || null,
        image: document.getElementById('pf-image').value.trim() || '/assets/masa-mall.jpg',
        spotlight: document.getElementById('pf-spotlight').checked
      };
      try {
        if (id) await API.updateProject(id, payload);
        else await API.createProject(payload);
        closeProjectModal();
        await loadAllData();
        render();
        showToast(id ? 'تم تحديث المشروع.' : 'تمت إضافة المشروع بنجاح.');
      } catch (err) { showToast(err.message, 'error'); }
    });

    document.getElementById('admin-leader-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('lf-id').value;
      const payload = {
        name: document.getElementById('lf-name').value.trim(),
        initials: document.getElementById('lf-initials').value.trim(),
        roleAr: document.getElementById('lf-roleAr').value.trim(),
        roleEn: document.getElementById('lf-roleEn').value.trim(),
        bio: document.getElementById('lf-bio').value.trim()
      };
      try {
        if (id) await API.updateLeader(id, payload);
        else await API.createLeader(payload);
        closeLeaderModal();
        await loadAllData();
        render();
        showToast('تم حفظ بيانات العضو.');
      } catch (err) { showToast(err.message, 'error'); }
    });

    document.getElementById('admin-value-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('vf-id').value;
      const payload = { title: document.getElementById('vf-title').value.trim(), desc: document.getElementById('vf-desc').value.trim() };
      try {
        if (id) await API.updateValue(id, payload);
        else await API.createValue(payload);
        closeValueModal();
        await loadAllData();
        render();
        showToast('تم حفظ القيمة.');
      } catch (err) { showToast(err.message, 'error'); }
    });

    checkAuth();
  });

  return {
    logout, setTab, openProjectModal, closeProjectModal, setSpotlight, deleteProject,
    updateInquiryStatus, deleteInquiry, openLeaderModal, closeLeaderModal, deleteLeader,
    openValueModal, closeValueModal, deleteValue
  };
})();
