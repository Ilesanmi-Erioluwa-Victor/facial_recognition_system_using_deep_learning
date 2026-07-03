require('dotenv').config();

const app = require('./app');
const { loadFaceApiModels } = require('./config/faceApiConfig');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await loadFaceApiModels();
    console.log('face-api.js models loaded successfully.');
  } catch (error) {
    console.warn('Face models could not be loaded. Download them before using recognition routes.');
    console.warn(error.message);
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
