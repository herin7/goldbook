import mongoose from 'mongoose';
import { METALS, PRODUCT_CATEGORIES, CARATS } from '../config/constants.js';
import { generateProductSerial } from '../utils/generators.js';

const productSchema = new mongoose.Schema({
    shop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Shop',
        required: true
    },
    // Auto-generated unique serial
    serialNumber: {
        type: String,
        unique: true,
        required: true
    },
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
        maxlength: [200, 'Name cannot exceed 200 characters']
    },
    category: {
        type: String,
        enum: PRODUCT_CATEGORIES,
        required: [true, 'Category is required']
    },
    metal: {
        type: String,
        enum: Object.values(METALS),
        required: [true, 'Metal type is required']
    },
    // Default carat for this product (for gold items)
    carat: {
        type: String,
        enum: Object.keys(CARATS),
        default: '22K'
    },
    // Default labour rate per gram
    defaultLabourRate: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    // Is labour calculated per piece or per gram
    labourRateType: {
        type: String,
        enum: ['PerGram', 'PerPiece', 'Percentage', 'Fixed'],
        default: 'PerGram'
    },
    // Default wastage percentage
    wastagePercent: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    // Making charge type
    makingChargeType: {
        type: String,
        enum: ['Labour', 'Percentage', 'Fixed'],
        default: 'Labour'
    },
    // HSN Code for GST
    hsnCode: {
        type: String,
        trim: true,
        default: '7113' // Default HSN for gold ornaments
    },
    // Barcode data (for future barcode scanning)
    barcodeData: {
        type: String,
        trim: true
    },
    // Product description
    description: {
        type: String,
        maxlength: 500
    },
    // Product image (base64 or URL)
    image: {
        type: String
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
});

// Indexes
productSchema.index({ shop: 1, name: 1 });
productSchema.index({ shop: 1, category: 1 });
productSchema.index({ shop: 1, metal: 1 });
productSchema.index({ serialNumber: 1 }, { unique: true });

// Pre-save: Generate serial number if not present
productSchema.pre('save', async function (next) {
    if (!this.serialNumber) {
        this.serialNumber = generateProductSerial();
    }
    next();
});

const Product = mongoose.model('Product', productSchema);

export default Product;
