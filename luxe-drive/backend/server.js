const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// --- HIGH SECURITY MIDDLEWARES ---
// Helmet sets various HTTP headers to secure against vulnerabilities like XSS
app.use(helmet());
// CORS allows secure cross-origin requests from our React frontend
app.use(cors());

// Body parser to accept JSON data in the request body
app.use(express.json());

// API Request Logging in development mode
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// API Route Imports
const authRoutes = require('./routes/authRoutes');

// Basic health-check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'success', message: 'LuxeDrive API is online and secure.' });
});

// Mount Routes
app.use('/api/users', authRoutes);
app.use('/api/cars', require('./routes/carRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));

// Configure the port
const PORT = process.env.PORT || 5000;

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 LuxeDrive Server running in [${process.env.NODE_ENV}] mode on port ${PORT}`);
});
