const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`✅ Vehicle Mock MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ Vehicle Mock DB Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
