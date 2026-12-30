const { getSupabase } = require('../db/supabase');

async function createInquiry(req, res, next) {
  try {
    const { name, phone, email, project, message } = req.body;
    if (!name || !phone || !message) {
      return res.status(400).json({ error: 'الاسم ورقم الهاتف والرسالة حقول مطلوبة.' });
    }
    const db = getSupabase();
    const id = 'inq-' + Date.now();
    const { error } = await db.from('inquiries').insert({
      id,
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: String(email || '').trim(),
      project_name: String(project || 'استفسار عام').trim(),
      message: String(message).trim(),
      status: 'جديد'
    });
    if (error) return next(error);

    return res.status(201).json({ ok: true, id, message: 'تم إرسال استفسارك بنجاح!' });
  } catch (err) {
    return next(err);
  }
}

async function listInquiries(req, res, next) {
  try {
    const db = getSupabase();
    const { status } = req.query;
    let query = db
      .from('inquiries')
      .select('id, name, phone, email, project_name, message, status, created_at')
      .order('created_at', { ascending: false });

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) return next(error);

    const inquiries = (data || []).map(i => ({
      id: i.id,
      name: i.name,
      phone: i.phone,
      email: i.email,
      project: i.project_name,
      message: i.message,
      status: i.status,
      createdAt: i.created_at
    }));
    return res.json({ inquiries });
  } catch (err) {
    return next(err);
  }
}

async function updateInquiryStatus(req, res, next) {
  try {
    const allowed = ['جديد', 'تم التواصل', 'مغلق'];
    const status = String(req.body.status || '').trim();
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'حالة غير صالحة.' });
    }
    const db = getSupabase();
    const { data, error } = await db
      .from('inquiries')
      .update({ status })
      .eq('id', req.params.id)
      .select('id');

    if (error) return next(error);
    if (!data || data.length === 0) return res.status(404).json({ error: 'الاستفسار غير موجود.' });
    return res.json({ ok: true, status });
  } catch (err) {
    return next(err);
  }
}

async function deleteInquiry(req, res, next) {
  try {
    const db = getSupabase();
    const { data, error } = await db.from('inquiries').delete().eq('id', req.params.id).select('id');
    if (error) return next(error);
    if (!data || data.length === 0) return res.status(404).json({ error: 'الاستفسار غير موجود.' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { createInquiry, listInquiries, updateInquiryStatus, deleteInquiry };
