const { areModelsLoaded } = require('../config/faceApiConfig');

function healthCheck(req, res) {
  res.json({
    success: true,
    status: 'ok',
    modelsLoaded: areModelsLoaded(),
    timestamp: new Date().toISOString(),
  });
}

module.exports = {
  healthCheck,
};
