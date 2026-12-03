const { Repository } = require('../utils/repository');
const { getPricingRules, DEFAULT_RULES } = require('../utils/pricingCalculator');

// @desc    Get system pricing configuration
// @route   GET /api/pricing
// @access  Public
exports.getPricingConfig = async (req, res) => {
  try {
    const rules = await getPricingRules();
    res.status(200).json({
      success: true,
      data: rules
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update system pricing configuration (Admin)
// @route   PUT /api/pricing
// @access  Private (Admin)
exports.updatePricingConfig = async (req, res) => {
  try {
    const { multipliers, taxRatePercent, securityDepositDefault, lateFeePerDay, demandPricingEnabled, demandMultiplier } = req.body;

    let existing = await Repository.findOne('PricingSettings', { key: 'default_pricing' });
    let updated;

    const dataToSave = {
      key: 'default_pricing',
      multipliers: multipliers || DEFAULT_RULES.multipliers,
      taxRatePercent: taxRatePercent !== undefined ? Number(taxRatePercent) : DEFAULT_RULES.taxRatePercent,
      securityDepositDefault: securityDepositDefault !== undefined ? Number(securityDepositDefault) : DEFAULT_RULES.securityDepositDefault,
      lateFeePerDay: lateFeePerDay !== undefined ? Number(lateFeePerDay) : DEFAULT_RULES.lateFeePerDay,
      demandPricingEnabled: demandPricingEnabled !== undefined ? Boolean(demandPricingEnabled) : DEFAULT_RULES.demandPricingEnabled,
      demandMultiplier: demandMultiplier !== undefined ? Number(demandMultiplier) : DEFAULT_RULES.demandMultiplier
    };

    if (existing) {
      updated = await Repository.findByIdAndUpdate('PricingSettings', existing._id, dataToSave);
    } else {
      updated = await Repository.create('PricingSettings', dataToSave);
    }

    res.status(200).json({
      success: true,
      message: 'Pricing rules updated successfully.',
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
