const { getSupabase } = require('../db/supabase');

function mapProjectRow(row, floors = []) {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    category: row.category,
    status: row.status,
    spotlight: Boolean(row.spotlight),
    description: row.description,
    highlights: Array.isArray(row.highlights_json) ? row.highlights_json : [],
    image: row.image,
    landArea: row.land_area !== null && row.land_area !== undefined ? Number(row.land_area) : null,
    builtRatio: row.built_ratio !== null && row.built_ratio !== undefined ? Number(row.built_ratio) : null,
    plazaRatio: row.plaza_ratio !== null && row.plaza_ratio !== undefined ? Number(row.plaza_ratio) : null,
    locationDetails: row.location_details || '',
    deliveryDate: row.delivery_date || '',
    startingPrice: row.starting_price || '',
    paymentPlan: row.payment_plan || '',
    unitTypes: row.unit_types || '',
    totalFloors: row.total_floors || '',
    floors: floors.map(f => ({
      label: f.label,
      labelEn: f.label_en || '',
      area: Number(f.area),
      usage: f.usage
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function normalizeFloors(floors) {
  if (!Array.isArray(floors)) return [];
  return floors
    .filter(f => f && String(f.label || '').trim() && Number(f.area) > 0 && String(f.usage || '').trim())
    .map((f, idx) => ({
      label: String(f.label).trim(),
      label_en: String(f.labelEn || '').trim(),
      area: Number(f.area),
      usage: String(f.usage).trim(),
      sort_order: idx + 1
    }));
}

async function listProjects(req, res, next) {
  try {
    const db = getSupabase();
    const { city, status, q } = req.query;

    let query = db
      .from('projects')
      .select('*, project_floors(label, label_en, area, usage, sort_order)')
      .order('spotlight', { ascending: false })
      .order('created_at', { ascending: false });

    if (city && city !== 'all') query = query.eq('city', city);
    if (status && status !== 'all') query = query.eq('status', status);

    const { data, error } = await query;
    if (error) return next(error);

    let projects = (data || []).map(row => {
      const sortedFloors = (row.project_floors || []).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      return mapProjectRow(row, sortedFloors);
    });

    if (q && q.trim()) {
      const term = q.trim().toLowerCase();
      projects = projects.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.city.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );
    }

    return res.json({ projects });
  } catch (err) {
    return next(err);
  }
}

async function getProjectById(req, res, next) {
  try {
    const db = getSupabase();
    const { data, error } = await db
      .from('projects')
      .select('*, project_floors(label, label_en, area, usage, sort_order)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) return next(error);
    if (!data) return res.status(404).json({ error: 'المشروع غير موجود.' });

    const sortedFloors = (data.project_floors || []).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    return res.json({ project: mapProjectRow(data, sortedFloors) });
  } catch (err) {
    return next(err);
  }
}

async function createProject(req, res, next) {
  try {
    const db = getSupabase();
    const {
      name, city, category, status, spotlight, description, highlights, image,
      landArea, builtRatio, plazaRatio,
      locationDetails, deliveryDate, startingPrice, paymentPlan, unitTypes, totalFloors,
      floors
    } = req.body;

    if (!name || !city || !description) {
      return res.status(400).json({ error: 'الاسم والمدينة والوصف حقول مطلوبة.' });
    }

    const id = 'proj-' + Date.now();
    const highlightsArr = Array.isArray(highlights)
      ? highlights
      : String(highlights || '').split(',').map(s => s.trim()).filter(Boolean);

    if (spotlight) {
      await db.from('projects').update({ spotlight: false }).neq('id', '');
    }

    const { data: created, error } = await db
      .from('projects')
      .insert({
        id,
        name: String(name).trim(),
        city: String(city).trim(),
        category: String(category || 'تجاري').trim(),
        status: String(status || 'قائم').trim(),
        spotlight: Boolean(spotlight),
        description: String(description).trim(),
        highlights_json: highlightsArr,
        image: String(image || '/assets/masa-mall.jpg').trim(),
        land_area: landArea ? Number(landArea) : null,
        built_ratio: builtRatio ? Number(builtRatio) : null,
        plaza_ratio: plazaRatio ? Number(plazaRatio) : null,
        location_details: String(locationDetails || '').trim() || null,
        delivery_date: String(deliveryDate || '').trim() || null,
        starting_price: String(startingPrice || '').trim() || null,
        payment_plan: String(paymentPlan || '').trim() || null,
        unit_types: String(unitTypes || '').trim() || null,
        total_floors: String(totalFloors || '').trim() || null
      })
      .select()
      .single();

    if (error) return next(error);

    let insertedFloors = [];
    const normalizedFloors = normalizeFloors(floors);
    if (normalizedFloors.length > 0) {
      const floorRows = normalizedFloors.map(f => ({ ...f, project_id: id }));
      const { data: fData, error: fErr } = await db.from('project_floors').insert(floorRows).select();
      if (fErr) return next(fErr);
      insertedFloors = fData || [];
    }

    return res.status(201).json({ project: mapProjectRow(created, insertedFloors) });
  } catch (err) {
    return next(err);
  }
}

async function updateProject(req, res, next) {
  try {
    const db = getSupabase();
    const { id } = req.params;
    const { data: existing, error: fetchErr } = await db.from('projects').select('*').eq('id', id).maybeSingle();
    if (fetchErr) return next(fetchErr);
    if (!existing) return res.status(404).json({ error: 'المشروع غير موجود.' });

    const {
      name, city, category, status, spotlight, description, highlights, image,
      landArea, builtRatio, plazaRatio,
      locationDetails, deliveryDate, startingPrice, paymentPlan, unitTypes, totalFloors,
      floors
    } = req.body;

    const highlightsArr = highlights === undefined
      ? (existing.highlights_json || [])
      : Array.isArray(highlights)
        ? highlights
        : String(highlights).split(',').map(s => s.trim()).filter(Boolean);

    if (spotlight) {
      await db.from('projects').update({ spotlight: false }).neq('id', id);
    }

    const { error: updErr } = await db
      .from('projects')
      .update({
        name: name !== undefined ? String(name).trim() : existing.name,
        city: city !== undefined ? String(city).trim() : existing.city,
        category: category !== undefined ? String(category).trim() : existing.category,
        status: status !== undefined ? String(status).trim() : existing.status,
        spotlight: spotlight !== undefined ? Boolean(spotlight) : existing.spotlight,
        description: description !== undefined ? String(description).trim() : existing.description,
        highlights_json: highlightsArr,
        image: image !== undefined ? String(image).trim() : existing.image,
        land_area: landArea !== undefined ? (landArea ? Number(landArea) : null) : existing.land_area,
        built_ratio: builtRatio !== undefined ? (builtRatio ? Number(builtRatio) : null) : existing.built_ratio,
        plaza_ratio: plazaRatio !== undefined ? (plazaRatio ? Number(plazaRatio) : null) : existing.plaza_ratio,
        location_details: locationDetails !== undefined ? (String(locationDetails).trim() || null) : existing.location_details,
        delivery_date: deliveryDate !== undefined ? (String(deliveryDate).trim() || null) : existing.delivery_date,
        starting_price: startingPrice !== undefined ? (String(startingPrice).trim() || null) : existing.starting_price,
        payment_plan: paymentPlan !== undefined ? (String(paymentPlan).trim() || null) : existing.payment_plan,
        unit_types: unitTypes !== undefined ? (String(unitTypes).trim() || null) : existing.unit_types,
        total_floors: totalFloors !== undefined ? (String(totalFloors).trim() || null) : existing.total_floors,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (updErr) return next(updErr);

    if (Array.isArray(floors)) {
      await db.from('project_floors').delete().eq('project_id', id);
      const normalizedFloors = normalizeFloors(floors);
      if (normalizedFloors.length > 0) {
        const floorRows = normalizedFloors.map(f => ({ ...f, project_id: id }));
        const { error: fErr } = await db.from('project_floors').insert(floorRows);
        if (fErr) return next(fErr);
      }
    }

    const { data: updated, error: reFetchErr } = await db
      .from('projects')
      .select('*, project_floors(label, label_en, area, usage, sort_order)')
      .eq('id', id)
      .single();

    if (reFetchErr) return next(reFetchErr);
    const sortedFloors = (updated.project_floors || []).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    return res.json({ project: mapProjectRow(updated, sortedFloors) });
  } catch (err) {
    return next(err);
  }
}

async function setSpotlight(req, res, next) {
  try {
    const db = getSupabase();
    const { id } = req.params;
    const { data: existing, error: fetchErr } = await db.from('projects').select('id').eq('id', id).maybeSingle();
    if (fetchErr) return next(fetchErr);
    if (!existing) return res.status(404).json({ error: 'المشروع غير موجود.' });

    await db.from('projects').update({ spotlight: false }).neq('id', id);
    const { error } = await db.from('projects').update({ spotlight: true, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) return next(error);

    return res.json({ ok: true, id });
  } catch (err) {
    return next(err);
  }
}

async function deleteProject(req, res, next) {
  try {
    const db = getSupabase();
    const { data, error } = await db.from('projects').delete().eq('id', req.params.id).select('id');
    if (error) return next(error);
    if (!data || data.length === 0) return res.status(404).json({ error: 'المشروع غير موجود.' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listProjects, getProjectById, createProject, updateProject, setSpotlight, deleteProject };
