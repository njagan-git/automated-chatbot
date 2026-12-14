const express = require('express');
const router = express.Router();
const Vehicle = require('../models/vehicleModel');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/vehicle/my-vehicles
// @desc    Get logged in user's vehicles
router.get('/my-vehicles', protect, async (req, res) => {
    try {
        const vehicles = await Vehicle.find({ owner: req.user.id });
        res.json({ vehicles });
    } catch (error) {
        res.status(500).json({ msg: 'Server Error', error: error.message });
    }
});

// @route   POST /api/vehicle/register
// @desc    Register a new vehicle
router.post('/register', protect, async (req, res) => {
    try {
        const newVehicle = new Vehicle({
            ...req.body,
            owner: req.user.id // Attach the logged in user as the owner
        });
        await newVehicle.save();
        res.status(201).json({ msg: 'Vehicle registered successfully', vehicle: newVehicle });
    } catch (error) {
        res.status(500).json({ msg: 'Server Error', error: error.message });
    }
});

// @route   PUT /api/vehicle/transfer/:regNo
// @desc    Transfer ownership of a vehicle
router.put('/transfer/:regNo', protect, async (req, res) => {
    try {
        const { newOwnerName, newOwnerFather, newOwnerMobile, newOwnerEmail, newOwnerAddress } = req.body;
        const vehicle = await Vehicle.findOne({ regNo: req.params.regNo });
        
        if (!vehicle) return res.status(404).json({ msg: 'Vehicle not found' });

        vehicle.ownerName = newOwnerName.toUpperCase();
        vehicle.fatherName = newOwnerFather;
        vehicle.mobile = newOwnerMobile;
        vehicle.email = newOwnerEmail;
        vehicle.address = newOwnerAddress;
        vehicle.permAddress = newOwnerAddress;
        
        // Detach from current user by assigning to a random new fake user ID
        const mongoose = require('mongoose');
        vehicle.owner = new mongoose.Types.ObjectId();
        
        await vehicle.save();
        res.json({ msg: 'Transfer successful', vehicle });
    } catch (error) {
        res.status(500).json({ msg: 'Server Error', error: error.message });
    }
});

// @route   PUT /api/vehicle/update/:regNo
// @desc    Update contact details for a vehicle
router.put('/update/:regNo', async (req, res) => {
    try {
        const { newMobile, newEmail, newAddress } = req.body;
        const vehicle = await Vehicle.findOne({ regNo: req.params.regNo });
        
        if (!vehicle) return res.status(404).json({ msg: 'Vehicle not found' });

        if (newAddress) {
            vehicle.address = newAddress;
            vehicle.permAddress = newAddress;
        }
        if (newMobile) vehicle.mobile = newMobile;
        if (newEmail) vehicle.email = newEmail;
        
        await vehicle.save();
        res.json({ msg: 'Details updated successfully', vehicle });
    } catch (error) {
        res.status(500).json({ msg: 'Server Error', error: error.message });
    }
});

// @route   GET /api/vehicle/:regNo
// @desc    Get vehicle details (Public search)
router.get('/:regNo', async (req, res) => {
    try {
        const vehicle = await Vehicle.findOne({ regNo: req.params.regNo });
        if (!vehicle) return res.status(404).json({ msg: 'Vehicle not found' });
        res.json(vehicle);
    } catch (error) {
        res.status(500).json({ msg: 'Server Error', error: error.message });
    }
});

module.exports = router;
