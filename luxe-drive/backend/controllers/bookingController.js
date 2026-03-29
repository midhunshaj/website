const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking');

// Initialize Razorpay SDK
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'dummy_id',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret',
});

// @desc    Generate a Razorpay Order for Vehicle Rental
// @route   POST /api/bookings/checkout
// @access  Private (Requires JWT)
const createCheckoutSession = async (req, res) => {
  try {
    const { carId, pricePerDay } = req.body;
    
    // Changed to a standard 1-day rental to match the invoice!
    const rentalDays = 1;
    const totalPaiseAmount = (pricePerDay * 100) * rentalDays; 

    // Create an Order on Razorpay's Secure Servers
    const options = {
      amount: totalPaiseAmount,
      currency: "INR", // Exclusively set to Indian Rupee
      receipt: `rcpt_${Date.now()}`, // Razorpay strictly limits this to 40 characters max!
    };

    const order = await razorpay.orders.create(options);
    if (!order) return res.status(500).send("Razorpay Network Error");

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Razorpay Gateway Error: Ensure you have added your API keys to .env.', error: error.message });
  }
};

// @desc    Verify the encrypted Razorpay Transaction Signature
// @route   POST /api/bookings/verify
// @access  Private
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || 'dummy_secret')
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // ✅ Payment is Verified!
      // Here you would normally do: await Booking.create({...}) to log the transaction in MongoDB
      res.status(200).json({ message: "Payment verified successfully", success: true });
    } else {
      res.status(400).json({ message: "Invalid cryptographic signature sent!", success: false });
    }
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

module.exports = { createCheckoutSession, verifyPayment };
