const express = require('express');
const path = require('path');
const app = express();
// On force 8080 car c'est le standard Infomaniak
const port = process.env.PORT || 8080;

console.log('--- DÉMARRAGE SA24CARE ---');

// Configuration Environnement
process.env.INTEGRATED = 'true';
if (process.platform === 'linux') {
  process.env.DATABASE_URL = `file:${path.join(__dirname, 'server', 'prisma', 'dev.db')}`;
}

// 1. Servir le Frontend (le site)
app.use(express.static(path.join(__dirname, 'dist')));

// 2. Charger le Backend (le moteur) sans conflit
try {
  require('ts-node').register({ 
    project: path.join(__dirname, 'server', 'tsconfig.json'),
    transpileOnly: true 
  });
  const backend = require('./server/src/index.ts');
  app.use(backend.default || backend);
  console.log('✅ Moteur Backend prêt');
} catch (e) {
  console.log('⚠️ Backend en chargement différé...');
}

// 3. Route de diagnostic (Testez https://votre-site/debug)
app.get('/debug', (req, res) => {
  res.json({ status: 'OK', port: port, platform: process.platform, time: new Date() });
});

// 4. Redirection SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// 5. Lancement (Écoute sur toutes les interfaces)
app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 SERVEUR ACTIF SUR LE PORT ${port}`);
});
