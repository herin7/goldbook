import Product from '../models/Product.js';
import { generateProductSerial } from '../utils/generators.js';

/**
 * @desc    Get all products
 * @route   GET /api/products
 * @access  Private
 */
export const getProducts = async (req, res) => {
    try {
        const {
            category,
            metal,
            search,
            isActive = 'true',
            page = 1,
            limit = 100
        } = req.query;

        let query = { shop: req.shopId };

        if (category) query.category = category;
        if (metal) query.metal = metal;
        if (isActive !== 'all') query.isActive = isActive === 'true';

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { serialNumber: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [products, total] = await Promise.all([
            Product.find(query)
                .sort({ category: 1, name: 1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Product.countDocuments(query)
        ]);

        res.json({
            success: true,
            count: products.length,
            total,
            data: products
        });
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get products'
        });
    }
};

/**
 * @desc    Get single product
 * @route   GET /api/products/:id
 * @access  Private
 */
export const getProduct = async (req, res) => {
    try {
        const product = await Product.findOne({
            _id: req.params.id,
            shop: req.shopId
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get product'
        });
    }
};

/**
 * @desc    Create product
 * @route   POST /api/products
 * @access  Private
 */
export const createProduct = async (req, res) => {
    try {
        const {
            name,
            category,
            metal,
            carat,
            defaultLabourRate,
            labourRateType,
            wastagePercent,
            makingChargeType,
            hsnCode,
            description
        } = req.body;

        const product = await Product.create({
            shop: req.shopId,
            serialNumber: generateProductSerial(),
            name,
            category,
            metal,
            carat,
            defaultLabourRate,
            labourRateType,
            wastagePercent,
            makingChargeType,
            hsnCode,
            description
        });

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product
        });
    } catch (error) {
        console.error('Create product error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create product'
        });
    }
};

/**
 * @desc    Update product
 * @route   PUT /api/products/:id
 * @access  Private
 */
export const updateProduct = async (req, res) => {
    try {
        const product = await Product.findOne({
            _id: req.params.id,
            shop: req.shopId
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        const allowedFields = [
            'name', 'category', 'metal', 'carat',
            'defaultLabourRate', 'labourRateType', 'wastagePercent',
            'makingChargeType', 'hsnCode', 'description', 'isActive'
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                product[field] = req.body[field];
            }
        });

        await product.save();

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to update product'
        });
    }
};

/**
 * @desc    Delete product (soft delete)
 * @route   DELETE /api/products/:id
 * @access  Private
 */
export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findOne({
            _id: req.params.id,
            shop: req.shopId
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        product.isActive = false;
        await product.save();

        res.json({
            success: true,
            message: 'Product deactivated successfully'
        });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete product'
        });
    }
};

export default { getProducts, getProduct, createProduct, updateProduct, deleteProduct };
