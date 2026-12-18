const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.use('/nonljk', express.static(path.join(__dirname, 'public/nonljk')));
app.use('/lkbb',   express.static(path.join(__dirname, 'public/lkbb')));
app.use('/lkbb-suggest',   express.static(path.join(__dirname, 'public/lkbb-suggest')));
app.use('/', express.static(path.join(__dirname, 'public')));

// Opsional: 404 untuk path lain
app.use((req, res) => res.status(404).send('Not found'));

app.listen(PORT, () => {
  console.log(`Buka http://localhost:${PORT}/nonljk`);
  console.log(`Buka http://localhost:${PORT}/lkbb`);
  console.log(`Buka http://localhost:${PORT}/lkbb-suggest`);
});