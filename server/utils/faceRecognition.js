const canvas = require('canvas');
const { faceapi } = require('../config/faceApiConfig');

async function extractSingleFaceDescriptor(buffer) {
  const image = await canvas.loadImage(buffer);

  // The neural network first locates faces, then landmarks align the face for descriptor extraction.
  const detections = await faceapi
    .detectAllFaces(image)
    .withFaceLandmarks()
    .withFaceDescriptors();

  if (detections.length === 0) {
    const error = new Error('No face detected. Please upload a clear front-facing image.');
    error.statusCode = 400;
    throw error;
  }

  if (detections.length > 1) {
    const error = new Error('Multiple faces detected. Please upload an image with only one face.');
    error.statusCode = 400;
    throw error;
  }

  return Array.from(detections[0].descriptor);
}

function eyeAspectRatio(landmarks) {
  const leftEye = [36, 37, 38, 39, 40, 41];
  const rightEye = [42, 43, 44, 45, 46, 47];
  const pts = landmarks.positions;

  function ear(indices) {
    const p = (i) => ({ x: pts[indices[i]].x, y: pts[indices[i]].y });
    const d = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
    return (d(p(1), p(5)) + d(p(2), p(4))) / (2 * d(p(0), p(3)));
  }

  return (ear(leftEye) + ear(rightEye)) / 2;
}

async function detectLiveness(openBuffer, closedBuffer) {
  const [openImg, closedImg] = await Promise.all([
    canvas.loadImage(openBuffer),
    canvas.loadImage(closedBuffer),
  ]);

  const [openResult, closedResult] = await Promise.all([
    faceapi.detectAllFaces(openImg).withFaceLandmarks().withFaceDescriptors(),
    faceapi.detectAllFaces(closedImg).withFaceLandmarks().withFaceDescriptors(),
  ]);

  if (openResult.length === 0 || closedResult.length === 0) {
    const error = new Error('Face must be visible in both frames for liveness check.');
    error.statusCode = 400;
    throw error;
  }

  const openEAR = eyeAspectRatio(openResult[0].landmarks);
  const closedEAR = eyeAspectRatio(closedResult[0].landmarks);

  if (openEAR < 0.15 || closedEAR < 0.15) {
    throw Object.assign(new Error('Eyes must be visible and open during capture. Ensure good lighting.'), { statusCode: 400 });
  }

  const distance = euclideanDistance(
    Array.from(openResult[0].descriptor),
    Array.from(closedResult[0].descriptor)
  );

  if (distance > 0.6) {
    throw Object.assign(new Error('Face position changed too much between frames. Please stay still.'), { statusCode: 400 });
  }

  if (distance < 0.02) {
    throw Object.assign(new Error('Liveness check failed. Please use a live camera feed, not a static image.'), { statusCode: 400 });
  }

  return { alive: true, openEAR: Number(openEAR.toFixed(3)), closedEAR: Number(closedEAR.toFixed(3)), similarity: Number(distance.toFixed(4)) };
}

function euclideanDistance(firstEmbedding, secondEmbedding) {
  if (firstEmbedding.length !== secondEmbedding.length) {
    throw new Error('Embeddings must have the same length.');
  }

  const sumOfSquares = firstEmbedding.reduce((sum, value, index) => {
    const difference = value - secondEmbedding[index];
    return sum + difference * difference;
  }, 0);

  return Math.sqrt(sumOfSquares);
}

function confidenceFromDistance(distance, threshold) {
  const normalized = Math.max(0, 1 - distance / threshold);
  return Number((normalized * 100).toFixed(2));
}

module.exports = {
  extractSingleFaceDescriptor,
  detectLiveness,
  euclideanDistance,
  confidenceFromDistance,
};
