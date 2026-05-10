const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 8080;

console.log('=== DIAGNOSTIC COMPLET CAREFLOW ===');
console.log('Date/Heure :', new Date().toISOString());
console.log('Variables ENV :', JSON.stringify({
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV,
  HOSTNAME: process.env.HOSTNAME
}, null, 2));

app.use(express.static(path.join(__dirname, 'dist')));

app.get('/health', (req, res) => res.status(200).send('HEALTH OK'));

app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'dist', 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      console.error('❌ Erreur envoi index.html :', err.message);
      res.status(500).send('Erreur interne (index.html manquant)');
    }
  });
});

const server = app.listen(port, '0.0.0.0', () => {
  console.log('✅ SERVEUR DÉMARRÉ');
  console.log('👉 URL Locale : http://localhost:' + port);
  console.log('👉 Host : 0.0.0.0');
});

server.on('error', (err) => {
  console.error('❌ ERREUR CRITIQUE SERVEUR :', err);
  if (err.code === 'EADDRINUSE') {
    console.log('Le port ' + port + ' est déjà utilisé. Tentative sur le 3000...');
    app.listen(3000, '0.0.0.0');
  }
});

// Garder vivant
setInterval(() => {
  if (!server.listening) console.log('⚠️ Attention : Le serveur ne semble plus écouter...');
}, 10000);
