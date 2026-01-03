import express from 'express';
import { getShop, updateShop } from '../controllers/shopController.js';
import { protect, ownerOnly } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getShop);
router.put('/', ownerOnly, updateShop);

export default router;
