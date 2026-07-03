const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.warn('Supabase credentials are missing. Database routes will fail until .env is configured.');
}

const supabase = createClient(supabaseUrl || 'http://localhost:54321', serviceRoleKey || 'missing-key', {
  realtime: { transport: ws },
});

module.exports = supabase;
