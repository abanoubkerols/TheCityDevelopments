const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getSupabase } = require('../db/supabase');
const env = require('../config/env');

function setAuthCookie(res, payload) {
  const token = jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
  res.cookie('tc_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  return token;
}

async function login(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' });
    }

    const db = getSupabase();
    const { data: user, error } = await db
      .from('users')
      .select('id, name, email, password_hash, role')
      .eq('email', email)
      .maybeSingle();

    if (error) return next(error);

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'بيانات الدخول غير صحيحة.' });
    }

    const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
    const token = setAuthCookie(res, payload);

    return res.json({ user: payload, token });
  } catch (err) {
    return next(err);
  }
}

function logout(_req, res) {
  res.clearCookie('tc_token');
  return res.json({ ok: true, message: 'تم تسجيل الخروج بنجاح.' });
}

function me(req, res) {
  return res.json({ user: req.user });
}

async function updateAccount(req, res, next) {
  try {
    const currentPassword = String(req.body.currentPassword || '');
    const newEmail = req.body.email !== undefined ? String(req.body.email).trim().toLowerCase() : '';
    const newName = req.body.name !== undefined ? String(req.body.name).trim() : '';
    const newPassword = req.body.newPassword !== undefined ? String(req.body.newPassword) : '';

    if (!currentPassword) {
      return res.status(400).json({ error: 'يرجى إدخال كلمة المرور الحالية لتأكيد التغييرات.' });
    }

    if (newPassword && newPassword.length < 8) {
      return res.status(400).json({ error: 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.' });
    }

    if (newEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      return res.status(400).json({ error: 'صيغة البريد الإلكتروني غير صحيحة.' });
    }

    const db = getSupabase();
    const { data: user, error } = await db
      .from('users')
      .select('id, name, email, password_hash, role')
      .eq('id', req.user.id)
      .maybeSingle();

    if (error) return next(error);
    if (!user || !bcrypt.compareSync(currentPassword, user.password_hash)) {
      return res.status(401).json({ error: 'كلمة المرور الحالية غير صحيحة.' });
    }

    if (newEmail && newEmail !== user.email) {
      const { data: taken } = await db
        .from('users')
        .select('id')
        .eq('email', newEmail)
        .neq('id', user.id)
        .maybeSingle();
      if (taken) {
        return res.status(409).json({ error: 'هذا البريد الإلكتروني مستخدم بالفعل.' });
      }
    }

    const updates = {
      name: newName || user.name,
      email: newEmail || user.email
    };
    if (newPassword) {
      updates.password_hash = bcrypt.hashSync(newPassword, 10);
    }

    const { error: updErr } = await db
      .from('users')
      .update(updates)
      .eq('id', user.id);

    if (updErr) return next(updErr);

    const payload = { id: user.id, name: updates.name, email: updates.email, role: user.role };
    const token = setAuthCookie(res, payload);

    return res.json({
      ok: true,
      user: payload,
      token,
      message: 'تم تحديث بيانات حساب الأدمن بنجاح.'
    });
  } catch (err) {
    return next(err);
  }
}

async function changePassword(req, res, next) {
  return updateAccount(req, res, next);
}

module.exports = { login, logout, me, updateAccount, changePassword };
