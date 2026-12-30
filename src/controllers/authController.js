const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getSupabase } = require('../db/supabase');
const env = require('../config/env');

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
    const token = jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });

    res.cookie('tc_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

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

async function changePassword(req, res, next) {
  try {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.' });
    }

    const db = getSupabase();
    const { data: user, error } = await db
      .from('users')
      .select('id, password_hash')
      .eq('id', req.user.id)
      .maybeSingle();

    if (error) return next(error);
    if (!user || !bcrypt.compareSync(currentPassword, user.password_hash)) {
      return res.status(401).json({ error: 'كلمة المرور الحالية غير صحيحة.' });
    }

    const newHash = bcrypt.hashSync(newPassword, 10);
    const { error: updErr } = await db
      .from('users')
      .update({ password_hash: newHash })
      .eq('id', user.id);

    if (updErr) return next(updErr);
    return res.json({ ok: true, message: 'تم تغيير كلمة المرور بنجاح.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { login, logout, me, changePassword };
