const express = require('express');
const path = require('path');
const app = express();

// Diagnostic immédiat (AVANT tout chargement lourd)
app.get('/ping', (req, res) => res.status(200).send('PONG'));
app.get('/health', (req, res) => res.json({ status: 'ALIVE', time: new Date() }));

const port = process.env.PORT || 8080;

console.log('=== SYSTÈME CAREFLOW DÉMARRAGE ===');
console.log('PID:', process.pid);
console.log('Port:', port);
console.log('Node:', process.version);

// Configuration Environnement
process.env.INTEGRATED = 'true';
if (process.platform === 'linux') {
  const dbPath = path.join(__dirname, 'server', 'prisma', 'dev.db');
  process.env.DATABASE_URL = `file:${dbPath}`;
  console.log('🐧 Mode Linux - DB:', dbPath);
}

// 1. Servir le Frontend
app.use(express.static(path.join(__dirname, 'dist')));

// 2. Charger le Backend
try {
  require('ts-node').register({ 
    project: path.join(__dirname, 'server', 'tsconfig.json'),
    transpileOnly: true 
  });
  const backend = require('./server/src/index.ts');
  app.use(backend.default || backend);
  console.log('✅ Moteur Backend prêt');
} catch (e) {
  console.error('❌ Échec critique chargement Backend:', e.message);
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
    console.error(`❌ Port ${port} occupé. Tentative sur 3000...`);
    app.listen(3000, '0.0.0.0');
  } else {
    console.error('❌ Erreur Serveur:', err);
  }
});
