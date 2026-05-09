const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 8080;

console.log('--- DIAGNOSTIC CAREFLOW ---');
console.log('Tentative de démarrage sur le port:', port);
console.log('Répertoire courant:', __dirname);

app.use(express.static(path.join(__dirname, 'dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`✅ CareFlow est prêt et écoute sur le port ${port}`);
});
