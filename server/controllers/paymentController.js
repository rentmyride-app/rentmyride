const { Repository, generateId } = require('../utils/repository');

// @desc    Process simulated payment for a booking
// @route   POST /api/payments/simulate
// @access  Private (Customer)
exports.simulatePayment = async (req, res) => {
  try {
    const { bookingId, paymentMethod, simulateFailure } = req.body;

    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'Booking ID is required.' });
    }

    const booking = await Repository.findById('Booking', bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (String(booking.customerId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to pay for this booking.' });
    }

    // Check duplicate payment rule
    if (booking.paymentStatus === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'This booking has already been paid for. Duplicate payment prevented.'
      });
    }

    // Check existing payment record
    const existingPayment = await Repository.findOne('Payment', {
      bookingId: String(booking._id),
      status: 'Paid'
    });

    if (existingPayment) {
      return res.status(400).json({
        success: false,
        message: 'A successful payment transaction already exists for this booking.'
      });
    }

    // Allow user to test simulated failure state
    if (simulateFailure) {
      const failedPayment = await Repository.create('Payment', {
        paymentId: `PAY-${Date.now().toString().slice(-6)}`,
        transactionId: `TXN-FAIL-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        bookingId: booking._id,
        customerId: req.user._id,
        amount: booking.totalAmount,
        currency: 'INR',
        paymentMethod: paymentMethod || 'Card (Simulation)',
        status: 'Failed',
        paidAt: new Date().toISOString(),
        gatewayResponse: {
          mode: 'DEMO_COLLEGE_SIMULATION',
          message: 'Simulated payment was declined by test issuer bank.'
        }
      });

      await Repository.findByIdAndUpdate('Booking', booking._id, {
        paymentStatus: 'Failed'
      });

      return res.status(400).json({
        success: false,
        message: 'Simulated Payment Failed. Test transaction was declined.',
        payment: failedPayment
      });
    }

    // Process successful simulated payment
    const count = await Repository.count('Payment');
    const paymentId = `PAY-${10000 + count + 1}`;
    const transactionId = `TXN-${Date.now().toString().slice(-8)}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const newPayment = await Repository.create('Payment', {
      paymentId,
      transactionId,
      bookingId: booking._id,
      customerId: req.user._id,
      amount: booking.totalAmount,
      currency: 'INR',
      paymentMethod: paymentMethod || 'Card (Simulation)',
      status: 'Paid',
      paidAt: new Date().toISOString(),
      receiptUrl: `/api/payments/receipt/${paymentId}`,
      gatewayResponse: {
        mode: 'DEMO_COLLEGE_SIMULATION',
        gateway: 'RentMyRide Simulated Payment Gateway v1.0',
        authorized: true,
        referenceId: `REF-${Math.floor(Math.random() * 900000 + 100000)}`
      }
    });

    // Update booking payment and status
    await Repository.findByIdAndUpdate('Booking', booking._id, {
      paymentStatus: 'Paid',
      bookingStatus: 'Confirmed'
    });

    res.status(200).json({
      success: true,
      message: 'Simulated payment processed successfully. Booking confirmed!',
      data: newPayment
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get payment history
// @route   GET /api/payments
// @access  Private
exports.getPayments = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'customer') {
      query.customerId = String(req.user._id);
    }

    const payments = await Repository.find('Payment', query, { createdAt: -1 });

    const enriched = await Promise.all(
      payments.map(async (p) => {
        const booking = await Repository.findById('Booking', p.bookingId);
        let vehicle = null;
        if (booking) {
          vehicle = await Repository.findById('Vehicle', booking.vehicleId);
        }
        return {
          ...p,
          booking: booking ? {
            bookingId: booking.bookingId,
            pickupDate: booking.pickupDate,
            returnDate: booking.returnDate
          } : null,
          vehicle: vehicle ? {
            name: vehicle.name,
            brand: vehicle.brand,
            registrationNumber: vehicle.registrationNumber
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
};

// @desc    Get printable payment receipt details
// @route   GET /api/payments/receipt/:id
// @access  Private
exports.getReceipt = async (req, res) => {
  try {
    const payment = await Repository.findOne('Payment', {
      $or: [{ paymentId: req.params.id }, { _id: req.params.id }]
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Receipt not found.' });
    }

    const booking = await Repository.findById('Booking', payment.bookingId);
    const vehicle = booking ? await Repository.findById('Vehicle', booking.vehicleId) : null;
    const customer = await Repository.findById('User', payment.customerId);

    res.status(200).json({
      success: true,
      data: {
        receiptNumber: payment.paymentId,
        transactionId: payment.transactionId,
        paymentDate: payment.paidAt,
        paymentMethod: payment.paymentMethod,
        status: payment.status,
        amountPaid: payment.amount,
        customer: customer ? {
          name: customer.name,
          email: customer.email,
          phone: customer.phone
        } : null,
        booking: booking ? {
          bookingId: booking.bookingId,
          pickupDate: booking.pickupDate,
          returnDate: booking.returnDate,
          rentalDays: booking.rentalDays,
          baseDailyRate: booking.baseDailyRate,
          optimizedDailyRate: booking.optimizedDailyRate,
          baseRentalAmount: booking.baseRentalAmount,
          taxAmount: booking.taxAmount,
          securityDeposit: booking.securityDeposit,
          lateFee: booking.lateFee,
          totalAmount: booking.totalAmount
        } : null,
        vehicle: vehicle ? {
          name: vehicle.name,
          brand: vehicle.brand,
          category: vehicle.category,
          registrationNumber: vehicle.registrationNumber
        } : null
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
