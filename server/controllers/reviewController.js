const { Repository } = require('../utils/repository');

// @desc    Submit review for a completed rental
// @route   POST /api/reviews
// @access  Private (Customer)
exports.addReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Booking ID, rating, and review comment are required.' });
    }

    const booking = await Repository.findById('Booking', bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (String(booking.customerId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to review this booking.' });
    }

    // Check if review already submitted
    const existing = await Repository.findOne('Review', { bookingId: String(booking._id) });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already submitted a review for this rental.' });
    }

    const review = await Repository.create('Review', {
      vehicleId: booking.vehicleId,
      customerId: req.user._id,
      bookingId: booking._id,
      rating: Number(rating),
      comment: comment.trim(),
      userName: req.user.name
    });

    // Recalculate vehicle average rating
    const allReviews = await Repository.find('Review', { vehicleId: String(booking.vehicleId) });
    const avgRating = Number((allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length).toFixed(1));

    await Repository.findByIdAndUpdate('Vehicle', booking.vehicleId, {
      rating: avgRating,
      totalRatingsCount: allReviews.length
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been published.',
      data: review
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get reviews for a vehicle
// @route   GET /api/reviews/vehicle/:vehicleId
// @access  Public
exports.getVehicleReviews = async (req, res) => {
  try {
    const reviews = await Repository.find('Review', { vehicleId: req.params.vehicleId }, { createdAt: -1 });
    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Admin: Delete review
// @route   DELETE /api/reviews/:id
// @access  Private (Admin)
exports.deleteReview = async (req, res) => {
  try {
    await Repository.findByIdAndDelete('Review', req.params.id);
    res.status(200).json({ success: true, message: 'Review deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
