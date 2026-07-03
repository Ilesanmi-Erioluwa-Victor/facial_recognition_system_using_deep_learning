const path = require('path');
const faceapi = require('face-api.js');
const { Canvas, Image, ImageData } = require('canvas');

faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

let modelsLoaded = false;

async function loadFaceApiModels() {
  if (modelsLoaded) {
    return true;
  }

  const modelPath = path.join(__dirname, '..', 'models');

  // These models perform detection, landmark localization, and descriptor extraction.
  await faceapi.nets.ssdMobilenetv1.loadFromDisk(modelPath);
  await faceapi.nets.faceLandmark68Net.loadFromDisk(modelPath);
  await faceapi.nets.faceRecognitionNet.loadFromDisk(modelPath);

  modelsLoaded = true;
  return true;
}

function areModelsLoaded() {
  return modelsLoaded;
}

module.exports = {
  faceapi,
  loadFaceApiModels,
  areModelsLoaded,
};
