const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || process.env.SERVER_PORT || 8080;

console.log('--- DÉMARRAGE SÉCURISÉ CAREFLOW ---');
console.log('Port cible :', port);

// Empêcher le crash en cas d'erreur non gérée
process.on('uncaughtException', (err) => {
  console.error('💥 CRASH ÉVITÉ (Exception) :', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 CRASH ÉVITÉ (Rejection) :', reason);
});

app.use(express.static(path.join(__dirname, 'dist')));

app.get('/health', (req, res) => res.status(200).send('OK'));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 CareFlow est EN LIGNE et RESTE ALLUMÉ sur le port ${port}`);
});

// Garder le processus actif
setInterval(() => {}, 1000 * 60 * 60);
