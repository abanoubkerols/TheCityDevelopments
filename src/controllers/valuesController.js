const { getSupabase } = require('../db/supabase');

async function listValues(_req, res, next) {
  try {
    const db = getSupabase();
    const { data, error } = await db
      .from('company_values')
      .select('id, title, description')
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });

    if (error) return next(error);
    const values = (data || []).map(v => ({ id: v.id, title: v.title, desc: v.description }));
    return res.json({ values });
  } catch (err) {
    return next(err);
  }
}

async function createValue(req, res, next) {
  try {
    const { title, desc } = req.body;
    if (!title || !desc) {
      return res.status(400).json({ error: 'العنوان والوصف حقول مطلوبة.' });
    }
    const db = getSupabase();
    const id = 'val-' + Date.now();
    const { data: maxRow } = await db.from('company_values').select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
    const nextOrder = (maxRow ? maxRow.sort_order : 0) + 1;

    const { error } = await db.from('company_values').insert({
      id,
      title: String(title).trim(),
      description: String(desc).trim(),
      sort_order: nextOrder
    });
    if (error) return next(error);

    return res.status(201).json({ value: { id, title: String(title).trim(), desc: String(desc).trim() } });
  } catch (err) {
    return next(err);
  }
}

async function updateValue(req, res, next) {
  try {
    const db = getSupabase();
    const { data: existing, error: fetchErr } = await db.from('company_values').select('*').eq('id', req.params.id).maybeSingle();
    if (fetchErr) return next(fetchErr);
    if (!existing) return res.status(404).json({ error: 'القيمة غير موجودة.' });

    const title = req.body.title !== undefined ? String(req.body.title).trim() : existing.title;
    const desc = req.body.desc !== undefined ? String(req.body.desc).trim() : existing.description;

    const { error } = await db.from('company_values').update({ title, description: desc }).eq('id', existing.id);
    if (error) return next(error);

    return res.json({ value: { id: existing.id, title, desc } });
  } catch (err) {
    return next(err);
  }
}

async function deleteValue(req, res, next) {
  try {
    const db = getSupabase();
    const { data, error } = await db.from('company_values').delete().eq('id', req.params.id).select('id');
    if (error) return next(error);
    if (!data || data.length === 0) return res.status(404).json({ error: 'القيمة غير موجودة.' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listValues, createValue, updateValue, deleteValue };
