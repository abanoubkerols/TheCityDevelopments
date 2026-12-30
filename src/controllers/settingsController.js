const { getSupabase } = require('../db/supabase');

async function getSettings(_req, res, next) {
  try {
    const db = getSupabase();
    const { data, error } = await db.from('settings').select('key, value');
    if (error) return next(error);
    const settings = {};
    for (const r of (data || [])) settings[r.key] = r.value;
    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const db = getSupabase();
    const allowedKeys = [
      'brandAr', 'brandEn', 'heroBadge', 'heroTitle', 'heroSubtitle',
      'phone1', 'phone2', 'email', 'address', 'whatsapp'
    ];
    const rows = [];
    for (const key of allowedKeys) {
      if (req.body[key] !== undefined) {
        rows.push({ key, value: String(req.body[key]).trim() });
      }
    }
    if (rows.length > 0) {
      const { error } = await db.from('settings').upsert(rows, { onConflict: 'key' });
      if (error) return next(error);
    }
    return getSettings(req, res, next);
  } catch (err) {
    return next(err);
  }
}

async function getBackup(_req, res, next) {
  try {
    const db = getSupabase();
    const [projects, floors, leaders, values, inquiries, settings] = await Promise.all([
      db.from('projects').select('*'),
      db.from('project_floors').select('*'),
      db.from('leaders').select('*'),
      db.from('company_values').select('*'),
      db.from('inquiries').select('*'),
      db.from('settings').select('*')
    ]);
    res.setHeader('Content-Disposition', 'attachment; filename="the-city-backup.json"');
    return res.json({
      exportedAt: new Date().toISOString(),
      projects: projects.data || [],
      floors: floors.data || [],
      leaders: leaders.data || [],
      values: values.data || [],
      inquiries: inquiries.data || [],
      settings: settings.data || []
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getSettings, updateSettings, getBackup };
