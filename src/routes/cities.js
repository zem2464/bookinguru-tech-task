const express = require('express');
const router = express.Router();
const { getCities } = require('../services/citiesService');

router.get('/', async (req, res) => {
  try {
    const result = await getCities();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
