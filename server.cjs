const express = require('express');
const path = require('path');
const app = express();

// Diagnostic immédiat (AVANT tout chargement lourd)
app.get('/ping', (req, res) => res.status(200).send('PONG'));
app.get('/health', (req, res) => res.json({ status: 'ALIVE', time: new Date() }));

const port = 8080; // Retour au standard Jelastic maintenant que la compilation est OK

console.log('=== SYSTÈME CAREFLOW DÉMARRAGE ===');
console.log('Date:', new Date().toISOString());
console.log('PID:', process.pid);
console.log('Port Standard:', port);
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

// Chargement du Backend
async function loadBackend() {
  try {
    console.log('⏳ Chargement du Backend (compiled)...');
    const backendModule = await import('./server/dist/index.js');
    
    // Diagnostic
    console.log('Keys trouvées:', Object.keys(backendModule));
    
    const backend = backendModule.default || (typeof backendModule === 'function' ? backendModule : null);
    
    if (backend) {
      app.use(backend);
      console.log('✅ Moteur Backend prêt (Express App détectée)');
    } else {
      console.error('❌ Le module backend ne semble pas exporter une application Express par défaut.');
    }
  } catch (err) {
    console.error('❌ Erreur chargement backend:', err.message);
    try {
      console.log('⚠️ Tentative fallback source...');
      // Note: On évite import() sur .ts directement sans loader
      console.log('Faites npm run build:server si cette erreur persiste.');
    } catch (err2) {
      console.error('❌ Échec total du chargement backend:', err2.message);
    }
  }
}

loadBackend();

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
    if (port === 8080) {
      console.error(`❌ Port 8080 occupé. Tentative sur 7979...`);
      app.listen(7979, '0.0.0.0');
    } else {
      console.error(`❌ Port ${port} occupé. Tuez le processus avec 'pkill -f node'.`);
    }
  } else {
    console.error('❌ Erreur Serveur:', err);
  }
});
