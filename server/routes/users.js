const express = require('express');
const router = express.Router();
const { Repository } = require('../utils/repository');
const { protect } = require('../middleware/auth');

// @desc    Get public profile or user details
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await Repository.findById('User', req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        role: user.role,
        kycStatus: user.kycStatus
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
