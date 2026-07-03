const supabase = require('../config/supabaseClient');

async function listLogs(req, res, next) {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await supabase
      .from('verification_logs')
      .select('*, users(id, full_name, email)', { count: 'exact' })
      .order('attempted_at', { ascending: false })
      .range(from, to);

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data,
      pagination: { page, limit, total: count || 0 },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listLogs,
};
