const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 3000;

console.log('--- DIAGNOSTIC SYSTEME CAREFLOW ---');
console.log('PORT REEL DETECTE :', process.env.PORT);
console.log('PORT PAR DEFAUT UTILISE :', port);
console.log('ADRESSE IP :', process.env.IP || 'Non définie');

app.use(express.static(path.join(__dirname, 'dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`✅ CareFlow est prêt et écoute sur le port ${port}`);
});
