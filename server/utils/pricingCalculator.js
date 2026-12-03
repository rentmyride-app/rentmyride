const { Repository } = require('./repository');

// Default pricing rules fallback
const DEFAULT_RULES = {
  multipliers: {
    SUV: 1.25,
    Sedan: 1.10,
    'Luxury Car': 1.50,
    Hatchback: 1.00,
    Bike: 1.00,
    Scooter: 1.00,
    Other: 1.00
  },
  taxRatePercent: 18,
  securityDepositDefault: 1000,
  lateFeePerDay: 500,
  demandPricingEnabled: false,
  demandMultiplier: 1.15
};

/**
 * Fetch current system pricing settings from DB or default
 */
async function getPricingRules() {
  const settings = await Repository.findOne('PricingSettings', { key: 'default_pricing' });
  if (!settings) {
    return DEFAULT_RULES;
  }
  return {
    ...DEFAULT_RULES,
    ...settings,
    multipliers: {
      ...DEFAULT_RULES.multipliers,
      ...(settings.multipliers || {})
    }
  };
}

/**
 * Calculate full rental price breakdown on backend
 * 
 * @param {object} vehicle - Vehicle object with dailyRate and category
 * @param {Date|string} pickupDate - Start date
 * @param {Date|string} returnDate - End date
 * @param {object|null} overrideRules - Optional custom pricing rules
 * @returns {Promise<object>} Price breakdown
 */
async function calculateRentalPrice(vehicle, pickupDate, returnDate, overrideRules = null) {
  const rules = overrideRules || await getPricingRules();

  const start = new Date(pickupDate).getTime();
  const end = new Date(returnDate).getTime();

  if (isNaN(start) || isNaN(end)) {
    throw new Error('Valid pickup and return dates are required for price calculation.');
  }

  if (start >= end) {
    throw new Error('Return date must be strictly after pickup date.');
  }

  // Calculate rental duration in days (minimum 1 day)
  const diffHours = (end - start) / (1000 * 60 * 60);
  const rentalDays = Math.max(1, Math.ceil(diffHours / 24));

  const baseDailyRate = Number(vehicle.dailyRate) || 1000;
  const category = vehicle.category || 'Other';
  const categoryMultiplier = rules.multipliers[category] || 1.00;

  // Demand pricing adjustment if enabled
  const demandMultiplier = rules.demandPricingEnabled ? (rules.demandMultiplier || 1.15) : 1.00;
  const effectiveMultiplier = Number((categoryMultiplier * demandMultiplier).toFixed(2));

  // Optimized daily rate
  const optimizedDailyRate = Math.round(baseDailyRate * effectiveMultiplier);

  // Base rental total
  const baseRentalAmount = optimizedDailyRate * rentalDays;

  // Tax calculation (e.g. 18%)
  const taxRate = (rules.taxRatePercent || 18) / 100;
  const taxAmount = Math.round(baseRentalAmount * taxRate);

  // Security deposit (higher for Luxury / SUV)
  let securityDeposit = rules.securityDepositDefault || 1000;
  if (category === 'Luxury Car') securityDeposit = 3000;
  if (category === 'SUV') securityDeposit = 2000;

  // Final total amount
  const totalAmount = baseRentalAmount + taxAmount + securityDeposit;

  return {
    rentalDays,
    baseDailyRate,
    categoryMultiplier,
    demandMultiplier,
    effectiveMultiplier,
    optimizedDailyRate,
    baseRentalAmount,
    taxRatePercent: rules.taxRatePercent || 18,
    taxAmount,
    securityDeposit,
    lateFee: 0,
    totalAmount
  };
}

/**
 * Calculate late fees upon return if returned after scheduled return date
 */
async function calculateLateFee(scheduledReturn, actualReturn) {
  const scheduled = new Date(scheduledReturn).getTime();
  const actual = new Date(actualReturn).getTime();

  if (actual <= scheduled) {
    return { lateDays: 0, lateFee: 0 };
  }

  const rules = await getPricingRules();
  const diffHours = (actual - scheduled) / (1000 * 60 * 60);
  const lateDays = Math.ceil(diffHours / 24);
  const lateFeePerDay = rules.lateFeePerDay || 500;
  const lateFee = lateDays * lateFeePerDay;

  return {
    lateDays,
    lateFee
  };
}

module.exports = {
  getPricingRules,
  calculateRentalPrice,
  calculateLateFee,
  DEFAULT_RULES
};
