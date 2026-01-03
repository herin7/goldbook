import express from 'express';
import {
    getInventory,
    adjustInventory,
    setOpeningInventory
} from '../controllers/inventoryController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getInventory);
router.post('/adjust', adjustInventory);
router.post('/opening', setOpeningInventory);

export default router;
