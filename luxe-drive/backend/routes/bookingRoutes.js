const express = require('express');
const router = express.Router();
const { createCheckoutSession, verifyPayment } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

router.post('/checkout', protect, createCheckoutSession);
router.post('/verify', protect, verifyPayment);

module.exports = router;
