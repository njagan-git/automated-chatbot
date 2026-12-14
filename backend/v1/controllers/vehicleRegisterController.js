import { registerVehicle } from '../automation/registerVehicle.js';
export const executeVehicleRegister = async (req, res) => {
    console.log('📋 Executing vehicle registration automation...');
    const { taskType, ...taskData } = req.body;
    const result = await registerVehicle(taskData);
    
    if (result.success) {
        if (result.status === 'requires_input') {
            console.log('⏳ SDUI Engine: Paused for user input (Dynamic Form).');
        } else {
            console.log('🎉 SDUI Engine: Automation fully completed!');
        }
        return res.status(200).json(result);
    } else {
        console.log('❌ SDUI Engine: Automation failed:', result.message);
        return res.status(500).json(result);
    }
};
