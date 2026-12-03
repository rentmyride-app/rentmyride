const { Repository, generateId } = require('../utils/repository');
const { checkBookingConflict } = require('../utils/overlapValidator');
const { calculateRentalPrice, calculateLateFee } = require('../utils/pricingCalculator');

// In-memory mutex map for atomic booking reservation check
const vehicleLocks = new Map();

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private (Customer)
exports.createBooking = async (req, res) => {
  const customer = req.user;
  const { vehicleId, pickupDate, returnDate, pickupLocation, customerNotes } = req.body;

  if (!vehicleId || !pickupDate || !returnDate) {
    return res.status(400).json({ success: false, message: 'Vehicle, pickup date, and return date are required.' });
  }

  // Business Rule 2: A customer cannot confirm a vehicle booking until their KYC is verified
  if (customer.role === 'customer' && customer.kycStatus !== 'Verified') {
    return res.status(403).json({
      success: false,
      message: 'KYC Verification Required: You must have a verified KYC profile before booking any vehicle.',
      kycStatus: customer.kycStatus
    });
  }

  // Acquire lock for this vehicle to prevent simultaneous race conditions
  const lockKey = String(vehicleId);
  while (vehicleLocks.get(lockKey)) {
    await new Promise(r => setTimeout(r, 50));
  }
  vehicleLocks.set(lockKey, true);

  try {
    const vehicle = await Repository.findById('Vehicle', vehicleId);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found.' });
    }

    if (vehicle.approvalStatus !== 'Approved') {
      return res.status(400).json({ success: false, message: 'This vehicle is not currently approved for rental.' });
    }

    // Business Rule 5: A vehicle under maintenance cannot be booked
    if (vehicle.availabilityStatus === 'Under Maintenance') {
      return res.status(400).json({ success: false, message: 'Vehicle is currently under maintenance and unavailable for booking.' });
    }

    if (vehicle.availabilityStatus === 'Inactive') {
      return res.status(400).json({ success: false, message: 'Vehicle listing is currently inactive.' });
    }

    // Business Rule 4: Overlap Conflict Check
    const conflictResult = await checkBookingConflict(vehicle._id, pickupDate, returnDate);
    if (conflictResult.isConflict) {
      return res.status(409).json({
        success: false,
        message: 'The selected dates conflict with an existing confirmed booking for this vehicle. Please choose different dates.',
        conflictingBooking: conflictResult.conflictingBooking
      });
    }

    // Business Rule 7: Backend price calculation (never trust frontend totals)
    const priceCalculation = await calculateRentalPrice(vehicle, pickupDate, returnDate);

    // Auto-generate booking ID
    const count = await Repository.count('Booking');
    const bookingId = `BK-${10000 + count + 1}`;

    const newBooking = await Repository.create('Booking', {
      bookingId,
      customerId: customer._id,
      vehicleId: vehicle._id,
      ownerId: vehicle.ownerId,
      pickupDate: new Date(pickupDate).toISOString(),
      returnDate: new Date(returnDate).toISOString(),
      actualReturnDate: null,
      rentalDays: priceCalculation.rentalDays,
      baseDailyRate: priceCalculation.baseDailyRate,
      categoryMultiplier: priceCalculation.effectiveMultiplier,
      optimizedDailyRate: priceCalculation.optimizedDailyRate,
      baseRentalAmount: priceCalculation.baseRentalAmount,
      taxAmount: priceCalculation.taxAmount,
      securityDeposit: priceCalculation.securityDeposit,
      lateFee: 0,
      totalAmount: priceCalculation.totalAmount,
      paymentStatus: 'Pending',
      bookingStatus: 'Confirmed', // Confirmed reservation awaiting simulated payment
      pickupLocation: pickupLocation || vehicle.location || 'Central City Hub',
      customerNotes: customerNotes || ''
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully. Please complete the simulated payment.',
      data: newBooking,
      vehicle: {
        id: vehicle._id,
        name: vehicle.name,
        brand: vehicle.brand,
        registrationNumber: vehicle.registrationNumber,
        category: vehicle.category,
        image: vehicle.images[0]
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  } finally {
    vehicleLocks.delete(lockKey);
  }
};

// @desc    Get bookings based on user role (Customer sees own, Owner sees own vehicles, Admin sees all)
// @route   GET /api/bookings
// @access  Private
exports.getBookings = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'customer') {
      query.customerId = String(req.user._id);
    } else if (req.user.role === 'owner') {
      query.ownerId = String(req.user._id);
    } // Admin sees all

    let bookings = await Repository.find('Booking', query, { createdAt: -1 });

    // Populate vehicle and customer details
    const populated = await Promise.all(
      bookings.map(async (b) => {
        const vehicle = await Repository.findById('Vehicle', b.vehicleId);
        const customer = await Repository.findById('User', b.customerId);
        return {
          ...b,
          vehicle: vehicle ? {
            id: vehicle._id,
            name: vehicle.name,
            brand: vehicle.brand,
            registrationNumber: vehicle.registrationNumber,
            category: vehicle.category,
            image: vehicle.images ? vehicle.images[0] : ''
          } : null,
          customer: customer ? {
            id: customer._id,
            name: customer.name,
            email: customer.email,
            phone: customer.phone
          } : null
        };
      })
    );

    res.status(200).json({
      success: true,
      count: populated.length,
      data: populated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single booking by ID
// @route   GET /api/bookings/:id
// @access  Private
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Repository.findById('Booking', req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking record not found.' });
    }

    // Role-based privacy enforcement
    if (req.user.role === 'customer' && String(booking.customerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Unauthorized to view another customer\'s booking.' });
    }

    if (req.user.role === 'owner' && String(booking.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this booking.' });
    }

    const vehicle = await Repository.findById('Vehicle', booking.vehicleId);
    const customer = await Repository.findById('User', booking.customerId);
    const payment = await Repository.findOne('Payment', { bookingId: String(booking._id) });

    res.status(200).json({
      success: true,
      data: {
        ...booking,
        vehicle,
        customer: customer ? {
          id: customer._id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone
        } : null,
        payment
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Repository.findById('Booking', req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (req.user.role === 'customer' && String(booking.customerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Unauthorized to cancel this booking.' });
    }

    if (['Completed', 'Cancelled'].includes(booking.bookingStatus)) {
      return res.status(400).json({ success: false, message: `Booking cannot be cancelled because it is already ${booking.bookingStatus}.` });
    }

    const updated = await Repository.findByIdAndUpdate('Booking', req.params.id, {
      bookingStatus: 'Cancelled',
      cancellationReason: req.body.reason || 'Cancelled by user',
      paymentStatus: booking.paymentStatus === 'Paid' ? 'Refunded' : 'Failed'
    });

    // Ensure vehicle availability is Available
    await Repository.findByIdAndUpdate('Vehicle', booking.vehicleId, {
      availabilityStatus: 'Available'
    });

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully. Reservation released.',
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Owner or Admin approve or reject booking request
// @route   PUT /api/bookings/:id/status
// @access  Private (Owner, Admin)
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const booking = await Repository.findById('Booking', req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (req.user.role === 'owner' && String(booking.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const updated = await Repository.findByIdAndUpdate('Booking', req.params.id, {
      bookingStatus: status,
      customerNotes: remarks ? `${booking.customerNotes} | Note: ${remarks}` : booking.customerNotes
    });

    res.status(200).json({
      success: true,
      message: `Booking status updated to ${status}.`,
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Record vehicle return (Owner, Admin)
// @route   POST /api/bookings/:id/return
// @access  Private (Owner, Admin)
exports.recordVehicleReturn = async (req, res) => {
  try {
    const { returnCondition, markMaintenance, maintenanceReason } = req.body;
    const booking = await Repository.findById('Booking', req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (req.user.role === 'owner' && String(booking.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const actualReturnDate = new Date();
    const lateFeeInfo = await calculateLateFee(booking.returnDate, actualReturnDate);

    // Update booking status to Completed
    const updatedBooking = await Repository.findByIdAndUpdate('Booking', req.params.id, {
      bookingStatus: 'Completed',
      actualReturnDate: actualReturnDate.toISOString(),
      lateFee: lateFeeInfo.lateFee,
      totalAmount: booking.totalAmount + lateFeeInfo.lateFee
    });

    // Update vehicle status
    if (markMaintenance) {
      await Repository.findByIdAndUpdate('Vehicle', booking.vehicleId, {
        availabilityStatus: 'Under Maintenance',
        maintenanceStatus: 'Needs Service'
      });

      // Create maintenance record
      await Repository.create('Maintenance', {
        vehicleId: booking.vehicleId,
        ownerId: booking.ownerId,
        title: maintenanceReason || 'Post-Rental Inspection & Service',
        description: `Condition: ${returnCondition || 'Normal wear'}. Scheduled upon vehicle return.`,
        cost: 0,
        status: 'In Progress',
        serviceType: 'Periodic Service'
      });
    } else {
      await Repository.findByIdAndUpdate('Vehicle', booking.vehicleId, {
        availabilityStatus: 'Available',
        maintenanceStatus: 'Normal'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Vehicle return recorded successfully.',
      lateFee: lateFeeInfo.lateFee,
      lateDays: lateFeeInfo.lateDays,
      data: updatedBooking
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
