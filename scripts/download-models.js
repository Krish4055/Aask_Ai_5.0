import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const modelsDir = path.join(__dirname, '../public/models');

// Create models directory if it doesn't exist
if (!fs.existsSync(modelsDir)) {
  fs.mkdirSync(modelsDir, { recursive: true });
}

const modelFiles = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
  'face_expression_model-weights_manifest.json',
  'face_expression_model-shard1'
];

const baseUrl = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';

modelFiles.forEach(file => {
  const filePath = path.join(modelsDir, file);
  const fileUrl = `${baseUrl}/${file}`;
  
  https.get(fileUrl, (response) => {
    const writeStream = fs.createWriteStream(filePath);
    response.pipe(writeStream);
    
    writeStream.on('finish', () => {
      console.log(`Downloaded: ${file}`);
    });
  }).on('error', (err) => {
    console.error(`Error downloading ${file}:`, err);
  });
});