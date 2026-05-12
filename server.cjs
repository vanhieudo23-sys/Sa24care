const express = require('express');
const path = require('path');
const app = express();

// Diagnostic immédiat (AVANT tout chargement lourd)
app.get('/ping', (req, res) => res.status(200).send('PONG'));
app.get('/health', (req, res) => res.json({ status: 'ALIVE', time: new Date() }));

const port = 7979; // Forcé car c'est le seul port autorisé dans votre pare-feu Infomaniak

console.log('=== SYSTÈME CAREFLOW DÉMARRAGE ===');
console.log('Date:', new Date().toISOString());
console.log('PID:', process.pid);
console.log('Port Autorisé:', port);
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
const distPath = path.join(__dirname, 'dist');
console.log('📂 Dossier Frontend (dist):', distPath);
app.use(express.static(distPath));

// Chargement du Backend (Version Ultra-Compatible)
try {
  console.log('⏳ Chargement du Backend...');
  const backendPath = path.resolve(__dirname, 'server/dist/index.js');
  const backendModule = require(backendPath);
  
  // On cherche l'app Express (soit direct, soit dans .default)
  const backend = backendModule.default || (typeof backendModule === 'function' ? backendModule : null);
  
  if (backend && typeof backend === 'function') {
    app.use(backend);
    console.log('✅ Moteur Backend prêt (Express App chargée)');
  } else {
    console.error('❌ Erreur: Le backend chargé n\'est pas une fonction Express valide.');
    console.log('Contenu du module:', typeof backendModule);
  }
} catch (err) {
  console.error('❌ Erreur critique chargement backend:', err.message);
  console.log('Assurez-vous d\'avoir fait: cd server && npx tsc');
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
    console.error(`❌ Port ${port} occupé. Tuez le processus avec 'pkill -f node'.`);
  } else {
    console.error('❌ Erreur Serveur:', err);
  }
});
