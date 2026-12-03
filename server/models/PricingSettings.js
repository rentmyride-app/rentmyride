const mongoose = require('mongoose');

const PricingSettingsSchema = new mongoose.Schema({
  key: {
    type: String,
    default: 'default_pricing',
    unique: true
  },
  multipliers: {
    SUV: { type: Number, default: 1.25 },
    Sedan: { type: Number, default: 1.10 },
    'Luxury Car': { type: Number, default: 1.50 },
    Hatchback: { type: Number, default: 1.00 },
    Bike: { type: Number, default: 1.00 },
    Scooter: { type: Number, default: 1.00 },
    Other: { type: Number, default: 1.00 }
  },
  taxRatePercent: {
    type: Number,
    default: 18
  },
  securityDepositDefault: {
    type: Number,
    default: 1000
  },
  lateFeePerDay: {
    type: Number,
    default: 500
  },
  demandPricingEnabled: {
    type: Boolean,
    default: false
  },
  demandMultiplier: {
    type: Number,
    default: 1.15
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('PricingSettings', PricingSettingsSchema);
