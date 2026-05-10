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

// Import du Backend (on le fait après avoir set l'ENV)
try {
  const backendApp = require('./server/dist/index.js');
  app.use(backendApp);
  console.log('✅ Moteur Backend INTÉGRÉ');
} catch (err) {
  console.error('❌ Échec intégration Backend :', err.message);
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
