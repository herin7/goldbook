import express from 'express';
import { body } from 'express-validator';
import {
    getDealers,
    getDealer,
    createDealer,
    updateDealer,
    deleteDealer,
    getDealerAccount
} from '../controllers/dealerController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validation.js';

const router = express.Router();

router.use(protect);

const dealerValidation = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('type').optional().isIn(['Dealer', 'Customer', 'JobWorker']),
    body('phone').optional().matches(/^[6-9]\d{9}$/).withMessage('Valid phone number required')
];

router.get('/', getDealers);
router.get('/:id', getDealer);
router.get('/:id/account', getDealerAccount);
router.post('/', dealerValidation, validate, createDealer);
router.put('/:id', updateDealer);
router.delete('/:id', deleteDealer);

export default router;
