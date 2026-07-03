const supabase = require('../config/supabaseClient');

async function checkIn(req, res, next) {
  try {
    const { user_id } = req.body;
    if (!user_id) {
      return res.status(400).json({ success: false, message: 'User ID is required.' });
    }

    const { data: existing } = await supabase
      .from('attendance_logs')
      .select('*')
      .eq('user_id', user_id)
      .eq('attendance_date', new Date().toISOString().split('T')[0])
      .eq('status', 'checked_in')
      .maybeSingle();

    if (existing) {
      return res.status(400).json({ success: false, message: 'Already checked in today.' });
    }

    const { data, error } = await supabase
      .from('attendance_logs')
      .insert({ user_id, status: 'checked_in' })
      .select('*, users(full_name, email)')
      .single();

    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function checkOut(req, res, next) {
  try {
    const { user_id } = req.body;
    if (!user_id) {
      return res.status(400).json({ success: false, message: 'User ID is required.' });
    }

    const { data: record, error: findError } = await supabase
      .from('attendance_logs')
      .select('*')
      .eq('user_id', user_id)
      .eq('attendance_date', new Date().toISOString().split('T')[0])
      .eq('status', 'checked_in')
      .maybeSingle();

    if (findError) throw findError;
    if (!record) {
      return res.status(400).json({ success: false, message: 'No check-in record found for today.' });
    }

    const { data, error } = await supabase
      .from('attendance_logs')
      .update({ check_out_at: new Date().toISOString(), status: 'checked_out' })
      .eq('id', record.id)
      .select('*, users(full_name, email)')
      .single();

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function listAttendance(req, res, next) {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    const date = req.query.date || '';

    let query = supabase
      .from('attendance_logs')
      .select('*, users(full_name, email, role)', { count: 'exact' })
      .order('check_in_at', { ascending: false })
      .range(from, to);

    if (date) {
      query = query.eq('attendance_date', date);
    }

    const { data, error, count } = await query;
    if (error) throw error;

    res.json({ success: true, data, pagination: { page, limit, total: count || 0 } });
  } catch (error) {
    next(error);
  }
}

async function exportAttendanceCSV(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('attendance_logs')
      .select('*, users(full_name, email, role)')
      .order('check_in_at', { ascending: false });

    if (error) throw error;

    const headers = 'Name,Email,Role,Date,Check In,Check Out,Status';
    const rows = (data || []).map((r) =>
      [
        `"${r.users?.full_name || ''}"`,
        `"${r.users?.email || ''}"`,
        r.users?.role || '',
        r.attendance_date,
        r.check_in_at ? new Date(r.check_in_at).toLocaleString() : '',
        r.check_out_at ? new Date(r.check_out_at).toLocaleString() : '',
        r.status,
      ].join(',')
    );

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=attendance.csv');
    res.send([headers, ...rows].join('\n'));
  } catch (error) {
    next(error);
  }
}

async function exportLogsCSV(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('verification_logs')
      .select('*, users(full_name, email)')
      .order('attempted_at', { ascending: false });

    if (error) throw error;

    const headers = 'Timestamp,User,Email,Status,Confidence';
    const rows = (data || []).map((r) =>
      [
        new Date(r.attempted_at).toLocaleString(),
        `"${r.users?.full_name || 'Unknown'}"`,
        `"${r.users?.email || ''}"`,
        r.match_status,
        r.match_confidence != null ? (r.match_confidence * 100).toFixed(1) + '%' : '',
      ].join(',')
    );

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=verification_logs.csv');
    res.send([headers, ...rows].join('\n'));
  } catch (error) {
    next(error);
  }
}

module.exports = { checkIn, checkOut, listAttendance, exportAttendanceCSV, exportLogsCSV };
