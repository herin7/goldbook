import express from 'express';
import { body } from 'express-validator';
import {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct
} from '../controllers/productController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validation.js';

const router = express.Router();

router.use(protect);

const productValidation = [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('metal').isIn(['Gold', 'Silver']).withMessage('Valid metal type required')
];

router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', productValidation, validate, createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

export default router;
