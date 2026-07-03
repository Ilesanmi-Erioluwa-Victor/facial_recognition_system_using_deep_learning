const crypto = require('crypto');
const supabase = require('../config/supabaseClient');
const {
  extractSingleFaceDescriptor,
  detectLiveness,
  euclideanDistance,
  confidenceFromDistance,
} = require('../utils/faceRecognition');

const MATCH_THRESHOLD = Number(process.env.MATCH_THRESHOLD || 0.5);
const FACE_BUCKET = 'face-images';

async function registerUser(req, res, next) {
  try {
    const { full_name, email, role = 'student' } = req.body;

    if (!full_name || !email || !req.file) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and face image are required.',
      });
    }

    // Deep learning step: convert the uploaded face image into a 128D numerical descriptor.
    const embedding = await extractSingleFaceDescriptor(req.file.buffer);

    const fileExtension = req.file.mimetype === 'image/png' ? 'png' : 'jpg';
    const storagePath = `registered/${crypto.randomUUID()}.${fileExtension}`;

    const { error: uploadError } = await supabase.storage
      .from(FACE_BUCKET)
      .upload(storagePath, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data: user, error: userError } = await supabase
      .from('users')
      .insert({ full_name, email, role })
      .select()
      .single();

    if (userError) {
      throw userError;
    }

    const { error: embeddingError } = await supabase.from('face_embeddings').insert({
      user_id: user.id,
      embedding,
      image_url: storagePath,
    });

    if (embeddingError) {
      throw embeddingError;
    }

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: { user_id: user.id },
    });
  } catch (error) {
    next(error);
  }
}

async function verifyUser(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Face image is required.',
      });
    }

    // Deep learning step: extract the submitted live face descriptor for comparison.
    const submittedEmbedding = await extractSingleFaceDescriptor(req.file.buffer);

    const { data: storedEmbeddings, error } = await supabase
      .from('face_embeddings')
      .select('id, user_id, embedding, users(id, full_name, email, role)');

    if (error) {
      throw error;
    }

    let bestMatch = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const record of storedEmbeddings || []) {
      // Euclidean distance measures how close two 128D descriptors are in vector space.
      const distance = euclideanDistance(submittedEmbedding, record.embedding);

      if (distance < bestDistance) {
        bestDistance = distance;
        bestMatch = record;
      }
    }

    const matched = bestMatch && bestDistance <= MATCH_THRESHOLD;
    const confidence = matched ? confidenceFromDistance(bestDistance, MATCH_THRESHOLD) : 0;

    await supabase.from('verification_logs').insert({
      user_id: matched ? bestMatch.user_id : null,
      match_confidence: confidence,
      match_status: matched ? 'success' : 'no_match',
    });

    if (!matched) {
      return res.status(200).json({
        success: true,
        message: 'No match found.',
        match_status: 'no_match',
        match_confidence: confidence,
        user: null,
        threshold: MATCH_THRESHOLD,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Identity verified successfully.',
      match_status: 'success',
      match_confidence: confidence,
      distance: Number(bestDistance.toFixed(6)),
      threshold: MATCH_THRESHOLD,
      user: bestMatch.users,
    });
  } catch (error) {
    next(error);
  }
}

async function checkLiveness(req, res, next) {
  try {
    if (!req.files || !req.files.image_open || !req.files.image_closed) {
      return res.status(400).json({
        success: false,
        message: 'Both open-eye and closed-eye frames are required.',
      });
    }

    const result = await detectLiveness(req.files.image_open[0].buffer, req.files.image_closed[0].buffer);

    return res.json({ success: true, liveness: result.alive, ...result });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  registerUser,
  verifyUser,
  checkLiveness,
};
