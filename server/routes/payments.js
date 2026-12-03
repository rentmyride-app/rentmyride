const express = require('express');
const router = express.Router();
const { simulatePayment, getPayments, getReceipt } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/simulate', protect, simulatePayment);
router.get('/', protect, getPayments);
router.get('/receipt/:id', protect, getReceipt);

module.exports = router;
