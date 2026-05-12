const express = require('express');
const app = express();
app.get('/ping', (req, res) => res.send('PONG'));
app.listen(7980, () => console.log('Test server on 7980'));
