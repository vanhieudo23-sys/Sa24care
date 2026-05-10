const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 8080;

// CONFIGURATION BASE DE DONNÉES DYNAMIQUE
const isLinux = process.platform === 'linux';
if (isLinux) {
  // Sur Jelastic, on force le chemin vers la DB Linux
  process.env.DATABASE_URL = `file:${path.join(__dirname, 'server', 'prisma', 'dev.db')}`;
  console.log('🐧 Mode Linux détecté - DB :', process.env.DATABASE_URL);
}

console.log('=== FUSION FRONTEND + BACKEND CAREFLOW ===');

// Import du Backend (avec secours TS-Node)
try {
  const backendApp = require('./server/dist/index.js');
  app.use(backendApp);
  console.log('✅ Moteur Backend INTÉGRÉ (Compilé)');
} catch (err) {
  console.log('⚠️ Version compilée introuvable, tentative via TS-Node...');
  try {
    require('ts-node').register({ 
      project: './server/tsconfig.json',
      transpileOnly: true 
    });
    const backendApp = require('./server/src/index.ts');
    app.use(backendApp.default || backendApp);
    console.log('✅ Moteur Backend INTÉGRÉ (Source direct)');
  } catch (tsErr) {
    console.error('❌ Échec total intégration Backend :', tsErr.message);
  }
}

app.use(express.static(path.join(__dirname, 'dist')));

app.get('/health', (req, res) => res.status(200).send('FUSION OK'));

app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'dist', 'index.html');
  res.sendFile(indexPath);
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 CareFlow (Complet) est EN LIGNE sur le port ${port}`);
});
