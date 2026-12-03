const express = require('express');
const router = express.Router();
const {
  getMaintenances,
  createMaintenance,
  completeMaintenance
} = require('../controllers/maintenanceController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('owner', 'admin'), getMaintenances);
router.post('/', protect, authorize('owner', 'admin'), createMaintenance);
router.put('/:id/complete', protect, authorize('owner', 'admin'), completeMaintenance);

module.exports = router;
