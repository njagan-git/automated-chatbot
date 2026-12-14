const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    eId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    dob: { type: Date, required: true },
    gender: { type: String, required: true },
    phone: { type: String, required: true, unique: true, index: true },
    address: { type: String, required: true },
    issued: { type: Date, default: Date.now }
});

const User = mongoose.model('EidRecord', userSchema);
module.exports = User;