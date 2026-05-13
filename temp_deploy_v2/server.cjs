const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();

// Configuration du Port (Priorité à l'environnement Jelastic)
const port = process.env.PORT || 8080;

console.log('=== SYSTÈME CAREFLOW DÉMARRAGE ===');
console.log('Date:', new Date().toISOString());
console.log('PID:', process.pid);
console.log('Port Cible:', port);
console.log('Node Version:', process.version);
console.log('Platform:', process.platform);

// Diagnostic immédiat
app.get('/ping', (req, res) => res.status(200).send('PONG'));
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ALIVE', 
    time: new Date(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// 1. Configuration Environnement & Base de données
process.env.INTEGRATED = 'true';

// Si DATABASE_URL n'est pas défini dans l'environnement, fallback SQLite pour dev local
if (!process.env.DATABASE_URL) {
  const dbPath = path.resolve(__dirname, 'server/prisma/dev.db');
  if (fs.existsSync(dbPath)) {
    process.env.DATABASE_URL = `file:${dbPath}`;
    console.log('📂 Base de données SQLite (dev):', process.env.DATABASE_URL);
  } else {
    console.warn('⚠️ ATTENTION: Aucun DATABASE_URL défini et dev.db introuvable');
  }
} else {
  console.log('📂 Base de données configurée depuis DATABASE_URL');
}

// 2. Servir le Frontend
const distPath = path.resolve(__dirname, 'dist');
console.log('📂 Dossier Frontend (dist):', distPath);

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
} else {
  console.error('❌ ERREUR: Dossier dist/ introuvable. Avez-vous lancé npm run build ?');
}

// 3. Chargement du Backend
try {
  console.log('⏳ Chargement du Backend...');
  const backendBase = path.resolve(__dirname, 'server/dist/index');
  let backendPath = '';
  
  if (fs.existsSync(backendBase + '.js')) {
    backendPath = backendBase + '.js';
  } else if (fs.existsSync(backendBase + '.cjs')) {
    backendPath = backendBase + '.cjs';
  }

  if (backendPath) {
    console.log('📦 Fichier backend trouvé:', backendPath);
    const backendModule = require(backendPath);
    const backend = backendModule.default || (typeof backendModule === 'function' ? backendModule : null);
    
    if (backend && typeof backend === 'function') {
      app.use(backend);
      console.log('✅ Moteur Backend chargé avec succès');
    } else {
      console.error('❌ ERREUR: Le backend chargé n\'est pas une fonction Express valide.');
    }
  } else {
    console.error('❌ ERREUR: Backend compilé (index.js ou index.cjs) introuvable dans server/dist/');
    console.log('Action requise: cd server && npm install && npx tsc');
  }
} catch (err) {

  console.error('❌ ERREUR CRITIQUE chargement backend:', err.message);
  console.error(err.stack);
}

// 4. Redirection SPA (Doit être en dernier)
app.get('*', (req, res) => {
  const indexPath = path.join(distPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('Frontend non disponible (dist/index.html manquant)');
  }
});

// 5. Gestion des erreurs globales
process.on('uncaughtException', (err) => {
  console.error('💥 EXCEPTION NON GÉRÉE:', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('💥 REJECTION NON GÉRÉE:', reason);
});

// 6. Lancement du Serveur
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 SERVEUR ACTIF SUR LE PORT ${port}`);
  console.log(`🔗 URL Locale: http://localhost:${port}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${port} déjà utilisé. Tentative de récupération...`);
    console.log(`Action conseillée: pkill -f node`);
  } else {
    console.error('❌ Erreur Serveur Fatale:', err);
  }
});

