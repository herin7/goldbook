import express from 'express';
import {
    getDashboard,
    getOutstandingReport,
    getDailyReport,
    getStockReport
} from '../controllers/reportsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/outstanding', getOutstandingReport);
router.get('/daily', getDailyReport);
router.get('/stock', getStockReport);

export default router;
