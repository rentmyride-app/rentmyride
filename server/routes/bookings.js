const express = require('express');
const router = express.Router();
const {
  createBooking,
  getBookings,
  getBookingById,
  cancelBooking,
  updateBookingStatus,
  recordVehicleReturn
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createBooking);
router.get('/', protect, getBookings);
router.get('/:id', protect, getBookingById);
router.put('/:id/cancel', protect, cancelBooking);
router.put('/:id/status', protect, authorize('owner', 'admin'), updateBookingStatus);
router.post('/:id/return', protect, authorize('owner', 'admin'), recordVehicleReturn);

module.exports = router;
