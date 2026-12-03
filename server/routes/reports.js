const express = require('express');
const router = express.Router();
const {
  getCustomerReports,
  getOwnerReports,
  getAdminReports
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.get('/customer', protect, authorize('customer'), getCustomerReports);
router.get('/owner', protect, authorize('owner'), getOwnerReports);
router.get('/admin', protect, authorize('admin'), getAdminReports);

module.exports = router;
