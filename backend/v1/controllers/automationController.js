import { executeVehicleSearch } from './vehicleSearchController.js';
import { executeVehicleRegister } from './vehicleRegisterController.js';
import { executeVehicleTransfer } from './vehicleTransferController.js';
import { executeEidRegister } from './eidRegisterController.js';
import { executeEidSearch } from './eidSearchController.js';
import { waitForBackend } from '../utils/waitForBackend.js';

const taskControllers = {
    'vehicle_search': executeVehicleSearch,
    'vehicle_register': executeVehicleRegister,
    'vehicle_transfer': executeVehicleTransfer,
    'eid_register': executeEidRegister,
    'eid_search': executeEidSearch
};

// @desc    Execute automation task based on task type
export const executeTask = async (req, res) => {
    try {
        const { taskType } = req.body;

        console.log(`\n🤖 Automation Request Received`);
        console.log(`Task Type: ${taskType}`);

        const controller = taskControllers[taskType];
        
        if (!controller) {
            console.log('❌ Invalid task type specified:', taskType);
            return res.status(400).json({
                success: false,
                message: 'Invalid task type specified'
            });
        }
        
       // Check backend readiness before read-only search tasks
        if (taskType === 'vehicle_search') {
            await waitForBackend(process.env.VAHAN_BACKEND_URL);
        } else if (taskType === 'eid_search') {
            await waitForBackend(process.env.EID_BACKEND_URL);
        }

        // Dynamically route the request to the correct controller
        return await controller(req, res);

    } catch (error) {
        console.error('❌ Automation route error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error during automation: ' + error.message,
            data: null
        });
    }
};

// @desc    Check if automation service is running
export const getStatus = (req, res) => {
    res.json({
        success: true,
        message: 'Automation service is running',
        availableTasks: Object.keys(taskControllers),
        note: 'All tasks are now implemented'
    });
};
