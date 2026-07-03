const supabase = require('../config/supabaseClient');

const FACE_BUCKET = 'face-images';

async function listUsers(req, res, next) {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    const search = req.query.search || '';
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('users')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    const { data, error, count } = await query;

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

async function getUserById(req, res, next) {
  try {
    const { id } = req.params;

    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*, face_embeddings(id, image_url, created_at)')
      .eq('id', id)
      .single();

    if (userError) {
      throw userError;
    }

    const imagePath = user.face_embeddings?.[0]?.image_url;
    let signedImageUrl = null;

    if (imagePath) {
      const { data } = await supabase.storage.from(FACE_BUCKET).createSignedUrl(imagePath, 60 * 10);
      signedImageUrl = data?.signedUrl || null;
    }

    const { data: logs, error: logsError } = await supabase
      .from('verification_logs')
      .select('*')
      .eq('user_id', id)
      .order('attempted_at', { ascending: false })
      .limit(25);

    if (logsError) {
      throw logsError;
    }

    res.json({
      success: true,
      data: {
        ...user,
        signed_image_url: signedImageUrl,
        verification_logs: logs || [],
      },
    });
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const { id } = req.params;

    const { data: embedding } = await supabase
      .from('face_embeddings')
      .select('image_url')
      .eq('user_id', id)
      .maybeSingle();

    if (embedding?.image_url) {
      await supabase.storage.from(FACE_BUCKET).remove([embedding.image_url]);
    }

    const { error } = await supabase.from('users').delete().eq('id', id);

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listUsers,
  getUserById,
  deleteUser,
};
