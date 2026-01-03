import express from 'express';
import { body } from 'express-validator';
import {
    getEntries,
    getEntry,
    createEntry,
    finalizeEntry,
    deleteEntry
} from '../controllers/entryController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validation.js';

const router = express.Router();

router.use(protect);

const entryValidation = [
    body('dealer').notEmpty().withMessage('Dealer is required'),
    body('type').notEmpty().withMessage('Entry type is required'),
    body('items').isArray({ min: 1 }).withMessage('At least one item is required')
];

router.get('/', getEntries);
router.get('/:id', getEntry);
router.post('/', entryValidation, validate, createEntry);
router.post('/:id/finalize', finalizeEntry);
router.delete('/:id', deleteEntry);

export default router;
