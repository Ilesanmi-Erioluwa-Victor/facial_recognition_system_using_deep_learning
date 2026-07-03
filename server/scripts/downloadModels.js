const fs = require('fs');
const path = require('path');
const https = require('https');

const modelDir = path.join(__dirname, '..', 'models');
const baseUrl = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';

const files = [
  'ssd_mobilenetv1_model-shard1',
  'ssd_mobilenetv1_model-shard2',
  'ssd_mobilenetv1_model-weights_manifest.json',
  'face_landmark_68_model-shard1',
  'face_landmark_68_model-weights_manifest.json',
  'face_recognition_model-shard1',
  'face_recognition_model-shard2',
  'face_recognition_model-weights_manifest.json',
];

function downloadFile(fileName) {
  const destination = path.join(modelDir, fileName);
  const url = `${baseUrl}/${fileName}`;

  return new Promise((resolve, reject) => {
    if (fs.existsSync(destination)) {
      resolve();
      return;
    }

    const file = fs.createWriteStream(destination);

    https
      .get(url, (response) => {
        if (response.statusCode !== 200) {
          reject(new Error(`Failed to download ${fileName}: ${response.statusCode}`));
          return;
        }

        response.pipe(file);
        file.on('finish', () => {
          file.close(resolve);
        });
      })
      .on('error', reject);
  });
}

async function main() {
  fs.mkdirSync(modelDir, { recursive: true });

  for (const file of files) {
    console.log(`Downloading ${file}`);
    await downloadFile(file);
  }

  console.log('All face-api.js model files are available in server/models.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
