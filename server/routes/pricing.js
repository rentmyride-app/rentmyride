const express = require('express');
const router = express.Router();
const { getPricingConfig, updatePricingConfig } = require('../controllers/pricingController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getPricingConfig);
router.put('/', protect, authorize('admin'), updatePricingConfig);

module.exports = router;
