const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/vehicle', require('./routes/vehicleRoutes'));

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`✅ Vehicle Mock Backend Server running on http://localhost:${PORT}`);
});
