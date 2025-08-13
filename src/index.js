const express = require('express');
const citiesRouter = require('./routes/cities.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use('/cities', citiesRouter);

app.get('/', (req, res) => {
  res.send('Backend Recruitment Task API');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
