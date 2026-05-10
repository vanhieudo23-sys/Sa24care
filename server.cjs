const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || process.env.SERVER_PORT || 3000;

console.log('--- DIAGNOSTIC RÉSEAU CAREFLOW ---');
console.log('Port détecté via ENV :', process.env.PORT);
console.log('Port final utilisé :', port);

app.use(express.static(path.join(__dirname, 'dist')));

// Endpoint de test pour Jelastic
app.get('/health', (req, res) => res.status(200).send('OK'));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 CareFlow est EN LIGNE sur le port ${port}`);
});

server.on('error', (err) => {
  console.error('❌ ERREUR SERVEUR :', err);
});
