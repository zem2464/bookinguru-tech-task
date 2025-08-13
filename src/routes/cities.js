const express = require("express");
const router = express.Router();
const { getCities } = require("../services/citiesService.js");

router.get('/', async (req, res) => {
  try {
    // Support query params for pagination and country
    const { country, page, limit } = req.query;
    const result = await getCities({
      country: country || 'DE',
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 10,
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
