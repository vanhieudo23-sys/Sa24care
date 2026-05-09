const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 8080;

console.log('--- TENTATIVE FINALE CAREFLOW ---');
console.log('Utilisation du port standard Jelastic : 8080');

app.use(express.static(path.join(__dirname, 'dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 CareFlow est EN LIGNE sur le port ${port}`);
  console.log(`Diffuse sur toutes les interfaces (0.0.0.0)`);
});
