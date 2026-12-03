const express = require('express');
const router = express.Router();
const {
  submitKYC,
  getMyKYCStatus,
  getAllKYC,
  reviewKYC
} = require('../controllers/kycController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post(
  '/submit',
  protect,
  upload.fields([
    { name: 'licenseDoc', maxCount: 1 },
    { name: 'idDoc', maxCount: 1 }
  ]),
  submitKYC
);

router.get('/my-status', protect, getMyKYCStatus);
router.get('/all', protect, authorize('admin'), getAllKYC);
router.put('/:id/review', protect, authorize('admin'), reviewKYC);

module.exports = router;
