const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  paymentId: {
    type: String,
    unique: true,
    required: true
  },
  transactionId: {
    type: String,
    unique: true,
    required: true
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  paymentMethod: {
    type: String,
    enum: ['Card (Simulation)', 'UPI (Simulation)', 'Net Banking (Simulation)'],
    default: 'Card (Simulation)'
  },
  status: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
    default: 'Paid'
  },
  paidAt: {
    type: Date,
    default: Date.now
  },
  receiptUrl: {
    type: String,
    default: ''
  },
  gatewayResponse: {
    type: Object,
    default: { mode: 'DEMO_COLLEGE_SIMULATION', message: 'Payment simulated successfully' }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Payment', PaymentSchema);
