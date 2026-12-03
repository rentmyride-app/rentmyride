const express = require('express');
const router = express.Router();
const {
  getVehicles,
  getVehicle,
  checkAvailability,
  calculatePrice,
  createVehicle,
  updateVehicle,
  deleteVehicle
} = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getVehicles);
router.get('/:id/availability', checkAvailability);
router.get('/:id/calculate-price', calculatePrice);
router.get('/:id', getVehicle);

router.post('/', protect, authorize('owner', 'admin'), upload.single('vehicleImage'), createVehicle);
router.put('/:id', protect, authorize('owner', 'admin'), updateVehicle);
router.delete('/:id', protect, authorize('owner', 'admin'), deleteVehicle);

module.exports = router;
