const { getSupabase } = require('../db/supabase');

async function listLeaders(_req, res, next) {
  try {
    const db = getSupabase();
    const { data, error } = await db
      .from('leaders')
      .select('id, name, initials, role_en, role_ar, bio, sort_order')
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });

    if (error) return next(error);
    const leaders = (data || []).map(l => ({
      id: l.id,
      name: l.name,
      initials: l.initials,
      roleEn: l.role_en,
      roleAr: l.role_ar,
      bio: l.bio,
      sortOrder: l.sort_order
    }));
    return res.json({ leaders });
  } catch (err) {
    return next(err);
  }
}

async function createLeader(req, res, next) {
  try {
    const { name, initials, roleEn, roleAr, bio } = req.body;
    if (!name || !roleAr || !bio) {
      return res.status(400).json({ error: 'الاسم والمنصب العربي والنبذة حقول مطلوبة.' });
    }
    const db = getSupabase();
    const id = 'leader-' + Date.now();
    const cleanInitials = (initials || String(name).split(' ').slice(0, 2).map(w => w[0] || '').join('')).toUpperCase().slice(0, 3) || 'TC';

    const { data: maxRow } = await db.from('leaders').select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
    const nextOrder = (maxRow ? maxRow.sort_order : 0) + 1;

    const { data, error } = await db
      .from('leaders')
      .insert({
        id,
        name: String(name).trim(),
        initials: cleanInitials,
        role_en: String(roleEn || '').trim().toUpperCase(),
        role_ar: String(roleAr).trim(),
        bio: String(bio).trim(),
        sort_order: nextOrder
      })
      .select()
      .single();

    if (error) return next(error);
    return res.status(201).json({
      leader: { id: data.id, name: data.name, initials: data.initials, roleEn: data.role_en, roleAr: data.role_ar, bio: data.bio }
    });
  } catch (err) {
    return next(err);
  }
}

async function updateLeader(req, res, next) {
  try {
    const db = getSupabase();
    const { data: existing, error: fetchErr } = await db.from('leaders').select('*').eq('id', req.params.id).maybeSingle();
    if (fetchErr) return next(fetchErr);
    if (!existing) return res.status(404).json({ error: 'العضو غير موجود.' });

    const { name, initials, roleEn, roleAr, bio } = req.body;
    const { data, error } = await db
      .from('leaders')
      .update({
        name: name !== undefined ? String(name).trim() : existing.name,
        initials: initials !== undefined ? String(initials).trim().toUpperCase().slice(0, 3) : existing.initials,
        role_en: roleEn !== undefined ? String(roleEn).trim().toUpperCase() : existing.role_en,
        role_ar: roleAr !== undefined ? String(roleAr).trim() : existing.role_ar,
        bio: bio !== undefined ? String(bio).trim() : existing.bio
      })
      .eq('id', existing.id)
      .select()
      .single();

    if (error) return next(error);
    return res.json({
      leader: { id: data.id, name: data.name, initials: data.initials, roleEn: data.role_en, roleAr: data.role_ar, bio: data.bio }
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteLeader(req, res, next) {
  try {
    const db = getSupabase();
    const { data, error } = await db.from('leaders').delete().eq('id', req.params.id).select('id');
    if (error) return next(error);
    if (!data || data.length === 0) return res.status(404).json({ error: 'العضو غير موجود.' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listLeaders, createLeader, updateLeader, deleteLeader };
