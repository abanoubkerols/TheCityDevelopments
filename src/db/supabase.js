const { createClient } = require('@supabase/supabase-js');
const env = require('../config/env');

let client = null;

function getSupabase() {
  if (client) return client;
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    const err = new Error('إعدادات Supabase غير مكتملة. يرجى ضبط SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY في متغيرات البيئة.');
    err.statusCode = 500;
    throw err;
  }
  client = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  return client;
}

module.exports = { getSupabase };
