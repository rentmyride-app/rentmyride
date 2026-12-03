const express = require('express');
const router = express.Router();
const { addReview, getVehicleReviews, deleteReview } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, addReview);
router.get('/vehicle/:vehicleId', getVehicleReviews);
router.delete('/:id', protect, authorize('admin'), deleteReview);

module.exports = router;
