const express = require('express');
const router = express.Router();
const { Repository } = require('../utils/repository');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('owner', 'admin'));

// @desc    Get vehicles owned by the logged-in owner
// @route   GET /api/owners/my-vehicles
router.get('/my-vehicles', async (req, res) => {
  try {
    const vehicles = await Repository.find('Vehicle', { ownerId: String(req.user._id) }, { createdAt: -1 });
    res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @desc    Get booking requests for owner's vehicles
// @route   GET /api/owners/booking-requests
router.get('/booking-requests', async (req, res) => {
  try {
    const bookings = await Repository.find('Booking', { ownerId: String(req.user._id) }, { createdAt: -1 });

    const enriched = await Promise.all(
      bookings.map(async (b) => {
        const vehicle = await Repository.findById('Vehicle', b.vehicleId);
        const customer = await Repository.findById('User', b.customerId);
        return {
          ...b,
          vehicle,
          customer: customer ? {
            name: customer.name,
            email: customer.email,
            phone: customer.phone
          } : null
        };
      })
    );

    res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
