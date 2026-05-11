const express = require('express');
const path = require('path');
const app = express();

// Diagnostic immédiat (AVANT tout chargement lourd)
app.get('/ping', (req, res) => res.status(200).send('PONG'));
app.get('/health', (req, res) => res.json({ status: 'ALIVE', time: new Date() }));

const port = process.env.PORT || process.env.SERVER_PORT || 8080;

console.log('=== SYSTÈME CAREFLOW DÉMARRAGE ===');
console.log('Date:', new Date().toISOString());
console.log('PID:', process.pid);
console.log('Port Detecté:', port);
console.log('Node:', process.version);
console.log('Env:', JSON.stringify({
  PORT: process.env.PORT,
  SERVER_PORT: process.env.SERVER_PORT,
  NODE_ENV: process.env.NODE_ENV
}));

// Configuration Environnement
process.env.INTEGRATED = 'true';
if (process.platform === 'linux') {
  const dbPath = path.join(__dirname, 'server', 'prisma', 'dev.db');
  process.env.DATABASE_URL = `file:${dbPath}`;
  console.log('🐧 Mode Linux - DB:', dbPath);
}

// 1. Servir le Frontend
app.use(express.static(path.join(__dirname, 'dist')));

// 2. Charger le Backend (Version Compilée pour stabilité Jelastic)
try {
  console.log('⏳ Chargement du Backend (compiled)...');
  const backend = require('./server/dist/index.js');
  app.use(backend.default || backend);
  console.log('✅ Moteur Backend prêt');
} catch (e) {
  console.error('❌ Échec critique chargement Backend:', e.message);
  // On tente quand même de charger le TS si le JS manque (dev/fallback)
  try {
    console.log('⚠️ Fallback sur ts-node...');
    require('ts-node').register({ transpileOnly: true });
    const backendTS = require('./server/src/index.ts');
    app.use(backendTS.default || backendTS);
    console.log('✅ Moteur Backend (TS) prêt');
  } catch (e2) {
    console.error('❌ Échec total chargement Backend:', e2.message);
  }
}

// 3. Routes de base
app.get('/debug', (req, res) => {
  res.json({ 
    status: 'DEBUG', 
    port, 
    platform: process.platform, 
    env: process.env.NODE_ENV,
    dir: __dirname 
  });
});

// 4. Redirection SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// 5. Gestion des erreurs globales
process.on('uncaughtException', (err) => {
  console.error('💥 CRASH ÉVITÉ (Exception):', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('💥 CRASH ÉVITÉ (Rejection):', reason);
});

// 6. Lancement
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 SERVEUR ACTIF SUR LE PORT ${port}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    if (port === 8080 || port === process.env.PORT) {
      console.error(`❌ Port ${port} occupé. Tentative sur 3000...`);
      app.listen(3000, '0.0.0.0');
    } else if (port === 3000) {
      console.error(`❌ Port 3000 occupé. Tentative sur 7979...`);
      app.listen(7979, '0.0.0.0');
    }
  } else {
    console.error('❌ Erreur Serveur:', err);
  }
});
