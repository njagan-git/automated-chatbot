const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Vehicle = require('./models/vehicleModel');

dotenv.config();

const seedVehicles = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB...');

        // Clear existing vehicles
        await Vehicle.deleteMany();
        console.log('🗑️  Cleared existing vehicles...');

        // Create Mock Vehicles
        const vehicles = [
            {
                owner: new mongoose.Types.ObjectId(), // Fake Owner ID since we isolated it
                regNo: 'DL4CAF1234',
                regDate: '15/03/2020',
                rto: 'RTO Delhi (DL-04), Janakpuri',
                class: 'Motor Car/Light Motor Vehicle (LMV)',
                fuel: 'Petrol',
                model: 'MARUTI SWIFT VXI',
                year: '2020',
                engine: 'K12M' + Math.floor(Math.random() * 100000),
                chassis: 'MA3E' + Math.floor(Math.random() * 1000000000),
                color: 'White',
                seating: '5',
                insCompany: 'ICICI Lombard General Insurance',
                policyNo: 'POL/2024/' + Math.floor(Math.random() * 100000),
                insFrom: '15/03/2024',
                insUpto: '14/03/2025',
                insStatus: 'active',
                fitnessUpto: '14/03/2035',
                fitnessStatus: 'active',
                pucNo: 'PUC/DL/' + Math.floor(Math.random() * 100000),
                pucUpto: '14/09/2025',
                pucStatus: 'active',
                taxUpto: '14/03/2025',
                ownerName: 'RAJESH KUMAR',
                fatherName: 'SURESH KUMAR',
                mobile: '9876543210',
                email: 'rajesh.kumar@email.com',
                address: 'House No. 123, Sector 15, Rohini, New Delhi - 110085',
                permAddress: 'House No. 123, Sector 15, Rohini, New Delhi - 110085',
                financer: 'No Hypothecation'
            },
            {
                owner: new mongoose.Types.ObjectId(),
                regNo: 'MH01XY5678',
                regDate: '22/07/2019',
                rto: 'RTO Mumbai (MH-01), Tardeo',
                class: 'Motor Cycle/Scooter',
                fuel: 'Petrol',
                model: 'HONDA ACTIVA 6G',
                year: '2019',
                engine: 'HET' + Math.floor(Math.random() * 100000),
                chassis: 'ME4' + Math.floor(Math.random() * 1000000000),
                color: 'Black',
                seating: '2',
                insCompany: 'Bajaj Allianz General Insurance',
                policyNo: 'POL/2024/' + Math.floor(Math.random() * 100000),
                insFrom: '22/07/2024',
                insUpto: '21/07/2025',
                insStatus: 'active',
                fitnessUpto: '21/07/2034',
                fitnessStatus: 'active',
                pucNo: 'PUC/MH/' + Math.floor(Math.random() * 100000),
                pucUpto: '21/01/2025',
                pucStatus: 'warning',
                taxUpto: '21/07/2025',
                ownerName: 'PRIYA SHARMA',
                fatherName: 'VIJAY SHARMA',
                mobile: '9123456789',
                email: 'priya.sharma@email.com',
                address: 'Flat 301, Sunrise Apartments, Andheri West, Mumbai - 400053',
                permAddress: 'Flat 301, Sunrise Apartments, Andheri West, Mumbai - 400053',
                financer: 'HDFC Bank Ltd.'
            },
            {
                owner: new mongoose.Types.ObjectId(),
                regNo: 'KA03PQ9876',
                regDate: '10/11/2021',
                rto: 'RTO Bangalore (KA-03), Yeshwanthpur',
                class: 'Sport Utility Vehicle (SUV)',
                fuel: 'Diesel',
                model: 'HYUNDAI CRETA SX',
                year: '2021',
                engine: 'D4FB' + Math.floor(Math.random() * 100000),
                chassis: 'MAL' + Math.floor(Math.random() * 1000000000),
                color: 'Grey',
                seating: '7',
                insCompany: 'TATA AIG General Insurance',
                policyNo: 'POL/2024/' + Math.floor(Math.random() * 100000),
                insFrom: '10/11/2024',
                insUpto: '09/11/2025',
                insStatus: 'active',
                fitnessUpto: '09/11/2036',
                fitnessStatus: 'active',
                pucNo: 'PUC/KA/' + Math.floor(Math.random() * 100000),
                pucUpto: '09/05/2025',
                pucStatus: 'active',
                taxUpto: '09/11/2025',
                ownerName: 'AMIT PATEL',
                fatherName: 'RAMESH PATEL',
                mobile: '9988776655',
                email: 'amit.patel@email.com',
                address: 'Plot 45, Whitefield Main Road, Bangalore - 560066',
                permAddress: 'Plot 45, Whitefield Main Road, Bangalore - 560066',
                financer: 'No Hypothecation'
            }
        ];

        await Vehicle.insertMany(vehicles);
        console.log('✅ 3 Mock Vehicles Seeded Successfully!');
        
        process.exit();
    } catch (error) {
        console.error('❌ Seeding Error:', error);
        process.exit(1);
    }
};

seedVehicles();
