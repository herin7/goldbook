import express from 'express';
import { getTodayRates, setRates, getRateHistory, getRateForDate } from '../controllers/ratesController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getTodayRates);
router.post('/', setRates);
router.get('/history', getRateHistory);
router.get('/date/:date', getRateForDate);

export default router;
